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

export const SLUG = '2026-12-28-obtuse-count-perimeter-thirty-six';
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

const gc = (s: string | number) => T`\textcolor{#21c45d}{${s}}`;
void gc;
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
for (let c = 12; c <= 17; c++) for (let a = 1; a <= 18; a++) { const b = 36 - c - a; if (b >= a && b <= c && a + b > c) TRIS.push([a, b, c]); }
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
type Slot = { v: number; at: number; hl?: number; ok?: number; grey?: number; cnt?: [string, number] };
const RangeStrip: React.FC<{ x: number; y: number; w: number; h: number; fs: number; slots: Slot[]; end?: number }> = ({ x, y, w, h, fs, slots, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: 1 - ease(f, end - 7, 7) }}>
      {slots.map((s, i) => {
        if (f < s.at) return null;
        const hl = s.hl !== undefined && f >= s.hl;
        const grey = s.grey !== undefined && f >= s.grey;
        const ok = s.ok !== undefined && f >= s.ok;
        const px = x + i * (w + 12);
        return (
          <div key={s.v}>
            <div style={{ position: 'absolute', left: px, top: y, width: w, height: h, boxSizing: 'border-box', borderRadius: 18, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: fs, fontWeight: 900,
              background: hl ? AMB_S : ok ? OK_S : grey ? '#eceef4' : NEU, color: grey ? '#b4bac8' : C.ink, border: `6px solid ${hl ? AMB : ok ? OK : grey ? '#d8dce6' : '#cfd4e2'}`, opacity: ease(f, s.at, 8), transform: `scale(${hl ? 1 + 0.06 * Math.min(1, pop(f, s.hl ?? 0)) : 1})` }}>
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
      Triangles with {mk(m1, 'integer side lengths')} and {mk(m2, <>perimeter <Tex tex="36" size={sz} /></>)} are called {mk(m4, 'different')} if their sets of side lengths are different. How many different {mk(m3, 'obtuse')} triangles have integer side lengths and perimeter <Tex tex="36" size={sz} />?
    </div>
  );
};
const CHOICES = ['12', '13', '14', '15', '27'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number; end?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, whiteSpace: 'nowrap', opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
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
const Notebook: React.FC<{ x: number; y: number; s: number; t27: number; tQ: number; start?: number; nameOp?: number }> = ({ x, y, s, t27, tQ, start = 0, nameOp = 1 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 1020, height: 650, transformOrigin: '0 0', transform: `scale(${s})`, opacity: ease(f, start, 10), boxSizing: 'border-box', background: '#fffdf4', borderRadius: 28, border: `6px solid ${C.line}`, boxShadow: '0 8px 30px rgba(30,40,80,0.12)',
      backgroundImage: 'repeating-linear-gradient(transparent 0 61px, rgba(60,131,246,0.14) 61px 64px)' }}>
      <div style={{ position: 'absolute', left: 44, top: 20, fontSize: 60, fontWeight: 900, color: VIO, opacity: nameOp }}>Tobias</div>
      <div style={{ position: 'absolute', left: 50, top: 100, fontSize: 210, fontWeight: 900, lineHeight: 1, color: C.ink, opacity: ease(f, t27, 8), transform: `scale(${0.8 + 0.2 * pop(f, t27)})` }}>27</div>
      <div style={{ position: 'absolute', left: 390, top: 120, fontSize: 170, fontWeight: 900, lineHeight: 1, color: RED, opacity: ease(f, tQ, 8), transform: `scale(${pop(f, tQ)})` }}>?</div>
      <svg width={1020} height={650} style={{ position: 'absolute', left: 0, top: 0 }}>
        {TRIS.map((_, i) => {
          const col = i % 9, row = Math.floor(i / 9);
          const px = 40 + col * 108, py = 350 + row * 95;
          const sc = pop(f, t27 + 4 + i * 1.5);
          return (
            <g key={i} transform={`translate(${px + 40} ${py + 32}) scale(${sc}) translate(-40 -32)`} opacity={ease(f, t27 + 4 + i * 1.5, 6)}>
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
  const t27 = wf(scene, 0, 'twenty-seven');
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
      <Notebook x={100} y={170} s={1} t27={t27} tQ={tQ} start={2} />
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
        <g opacity={ease(f, tA, 10)}>
          <line x1={V[0]} y1={V[1]} x2={V[0] + 390} y2={V[1]} stroke={C.ink} strokeWidth={8} strokeLinecap="round" />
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
  const pulses = [wf(scene, 3, 'twelve'), wf(scene, 3, 'thirteen'), wf(scene, 3, 'fourteen'), wf(scene, 3, 'fifteen'), wf(scene, 3, 'twenty-seven')];
  return (
    <>
      <Notebook x={100 - 40 * k} y={170 - 20 * k} s={1 - 0.6 * k} t27={-100} tQ={-100} start={-20} nameOp={1 - k} />
      <Chip x={560} y={215} start={wf(scene, 1, '10-style')} color={VIO} soft size={52}>AMC 10-style</Chip>
      <QCard y={430} w={1800} start={10} m1={wf(scene, 1, 'whole-number')} m2={wf(scene, 1, 'perimeter')} m3={wf(scene, 2, 'obtuse')} m4={wf(scene, 2, 'different')} />
      <ChoiceRow x={60} y={730} size={56} pulses={pulses} start={10} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1);
  const Vs: P = [180, 800];
  const Vw: P = [800, 800];
  const th = (125 * Math.PI) / 180;
  const armW: P = [Vw[0] + 260 * Math.cos(th), Vw[1] - 260 * Math.sin(th)];
  const tw = wf(scene, 0, 'angle');
  const tOver = wf(scene, 0, 'over');
  const tObt = wf(scene, 0, 'obtuse');
  const tPage = wf(scene, 0, 'corner');
  const m = 40;
  return (
    <>
      <QCard w={1800} />
      <ChoiceRow x={60} y={420} size={52} />
      <Win from={tw} to={L2 + 6}>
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
        <Label x={225} y={720} center={false} size={48} color={MUT} start={tPage}>page corner</Label>
        <Label x={1120} y={700} center={false} size={56} color={OK} weight={900} start={tObt}>{'obtuse: > 90°'}</Label>
      </Win>
      <EqSplit x={160} y={620} size={56} parts={[[W('✓ perimeter'), wf(scene, 1, 'perimeter')], [<Tex key="a" tex="36" size={56} />, wf(scene, 1, 'thirty-six')], [W(', whole-number sides'), wf(scene, 1, 'thirty-six', 0, 14)]]} />
      <EqSplit x={160} y={730} size={56} parts={[[W('✓ one obtuse corner'), wf(scene, 1, 'one')]]} />
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1340} />
    <ChoiceRow x={60} y={560} size={52} />
    <Countdown scene={scene} seconds={5} x={1640} y={600} tick={TICK} />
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
      <Panel x={1160} y={410} w={720} start={wf(scene, 2, 'obtuse')}>
        <div style={{ whiteSpace: 'nowrap' }}><Tex tex={T`\text{Obtuse} \iff \text{longest}^2`} size={52} /></div>
        <div style={{ whiteSpace: 'nowrap' }}><Tex tex={T`>\ \text{short}^2 + \text{short}^2`} size={52} /></div>
      </Panel>
      <Label x={1170} y={712} center={false} w={700} size={48} color={C.ink} weight={800} start={wf(scene, 3, 'wide')}>the widest corner faces the longest side</Label>
    </>
  );
};

// ---------- solution 1: range ----------
const SolRange: SceneComponent = ({ scene }) => {
  const tAt = wf(scene, 1, 'side');
  const tLow = wf(scene, 1, 'twelve');
  return (
    <>
      <EqSplit x={100} y={200} size={60} parts={[[T`\text{short} + \text{short}`, wf(scene, 0, 'other')], [T`>\ \text{longest}`, wf(scene, 0, 'more')]]} />
      <EqSplit x={100} y={310} size={60} parts={[[T`\text{longest} + (\text{more than longest}) = 36`, wf(scene, 0, 'so')]]} />
      <EqSplit x={100} y={420} size={60} lastColor={OK} parts={[[T`\text{longest} <`, wf(scene, 0, 'under')], [T`18`, wf(scene, 0, 'eighteen')]]} />
      <EqSplit x={100} y={540} size={64} parts={[[T`11 + 11 + 11`, wf(scene, 1, 'elevens')], [T`= 33`, wf(scene, 1, 'thirty-three')]]} />
      <Chip x={900} y={542} start={wf(scene, 1, 'so')} color={RED} soft size={50}>33 &lt; 36: too short</Chip>
      <Label x={960} y={640} size={52} weight={900} color={C.ink} start={tAt}>longest side</Label>
      <RangeStrip x={310} y={715} w={200} h={110} fs={72} slots={[12, 13, 14, 15, 16, 17].map((v, i) => ({ v, at: tAt + i * 3, hl: v === 12 ? tLow : undefined }))} />
    </>
  );
};

// ---------- solution 1: shared pieces for the tables ----------
const LeftStrip: React.FC<{ hot: number; hotAt: number; greys?: [number, number][]; end?: number }> = ({ hot, hotAt, greys = [], end }) => (
  <RangeStrip x={70} y={200} w={90} h={84} fs={48} end={end}
    slots={[12, 13, 14, 15, 16, 17].map((v) => ({ v, at: 0, hl: v === hot ? hotAt : undefined, grey: greys.find((g) => g[0] === v)?.[1] }))} />
);
/** A row of short-side slots that turn green left to right between two moments. */
const fillSlots = (vs: number[], at0: number, t0: number, t1: number): Slot[] => vs.map((v, i) => ({ v, at: at0, ok: Math.round(t0 + ((t1 - t0) * i) / (vs.length - 1)) }));
const mkW = (scene: Scene) => (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);

// ---------- solution 1: longest 17 ----------
const SolSeventeen: SceneComponent = ({ scene }) => {
  const w = mkW(scene);
  const L2 = at(scene, 2);
  const endTab = at(scene, 3) + 40;
  const lt = (t: number) => Math.max(endTab, t);
  const s0 = lt(w(3, 'shortest'));
  return (
    <>
      <LeftStrip hot={17} hotAt={w(0, 'seventeen')} />
      <EqSplit x={70} y={330} size={68} parts={[[T`17^2 =`, w(0, 'squared')], [T`289`, w(0, 'eighty-nine')]]} />
      <Win from={0} to={endTab}>
        <EqSplit x={720} y={190} size={60} parts={[[T`\text{longest } 17`, w(0, 'seventeen')], [T`,\ \text{others add to}`, w(0, 'add')], [T`19`, w(0, 'nineteen')]]} />
        <EqSplit x={720} y={290} size={58} parts={[[T`2,\ 17`, w(1, 'seventeen')]]} />
        <EqSplit x={1000} y={290} size={58} parts={[[T`2^2 + 17^2 =`, w(1, 'four', 0, -6)], [T`4`, w(1, 'four')], [T`+\ 289`, w(1, 'eighty-nine')]]} />
        <EqSplit x={1000} y={370} size={58} parts={[[T`4 + 289 =`, w(1, 'is')], [T`293`, w(1, 'ninety-three')]]} />
        <Chip x={1000} y={457} start={w(1, 'more')} color={RED} soft size={50}>293 &gt; 289: not obtuse</Chip>
        <EqSplit x={720} y={572} size={58} parts={[[T`3,\ 16`, w(2, 'sixteen')]]} />
        <EqSplit x={1000} y={572} size={58} parts={[[T`3^2 + 16^2 =`, w(2, 'nine', 0, -6)], [T`9`, w(2, 'nine')], [T`+\ 256`, w(2, 'fifty-six')]]} />
        <EqSplit x={1000} y={652} size={58} parts={[[T`9 + 256 =`, w(2, 'is')], [T`265`, w(2, 'sixty-five')]]} />
        <Chip x={1000} y={739} start={w(2, 'less')} color={OK} soft size={50}>265 &lt; 289: obtuse</Chip>
      </Win>
      <Tri sides={[2, 17, 17]} x={70} y={800} u={40} start={w(1, 'seventeen')} end={L2} />
      <Tri sides={[3, 16, 17]} x={70} y={800} u={40} start={w(2, 'sixteen')} end={endTab} />
      <Label x={720} y={200} center={false} size={52} weight={900} start={s0}>shortest side</Label>
      <RangeStrip x={720} y={270} w={100} h={100} fs={64} slots={fillSlots([3, 4, 5, 6, 7, 8, 9], s0, lt(w(3, 'three')), lt(w(3, 'nine', 0, 0, 1)))} />
      <Label x={720} y={430} center={false} size={52} weight={900} start={lt(w(3, 'ten'))}>9, 10</Label>
      <PairBars x={900} y={438} a={9} b={10} start={lt(w(3, 'ten'))} />
      <Label x={720} y={530} center={false} size={52} color={C.ink} start={lt(w(3, 'closer'))}>closer pair → smaller total</Label>
      <Chip x={720} y={620} start={w(3, 'seven')} color={OK} size={64}>7 obtuse</Chip>
    </>
  );
};

// ---------- solution 1: longest 16 ----------
const SolSixteen: SceneComponent = ({ scene }) => {
  const w = mkW(scene);
  const L2 = at(scene, 2);
  const endTab = at(scene, 3) + 40;
  const lt = (t: number) => Math.max(endTab, t);
  const s0 = lt(w(3, 'shortest'));
  return (
    <>
      <LeftStrip hot={16} hotAt={w(0, 'sixteen')} />
      <EqSplit x={70} y={330} size={68} parts={[[T`16^2 =`, w(0, 'squared')], [T`256`, w(0, 'fifty-six')]]} />
      <Win from={0} to={endTab}>
        <EqSplit x={720} y={190} size={60} parts={[[T`\text{longest } 16`, w(0, 'sixteen')], [T`,\ \text{others add to}`, w(0, 'add')], [T`20`, w(0, 'twenty')]]} />
        <EqSplit x={720} y={290} size={58} parts={[[T`4,\ 16`, w(1, 'sixteen')]]} />
        <EqSplit x={1000} y={290} size={58} parts={[[T`4^2 + 16^2 =`, w(1, 'sixteen', 0, -6)], [T`16`, w(1, 'sixteen', 0, 0, 1)], [T`+\ 256`, w(1, 'fifty-six')]]} />
        <Chip x={1000} y={382} start={w(1, 'more')} color={RED} soft size={50}>more than 256: not obtuse</Chip>
        <EqSplit x={720} y={500} size={58} parts={[[T`5,\ 15`, w(2, 'fifteen')]]} />
        <EqSplit x={1000} y={500} size={58} parts={[[T`5^2 + 15^2 =`, w(2, 'twenty-five', 0, -6)], [T`25`, w(2, 'twenty-five')], [T`+\ 225`, w(2, 'twenty-five', 0, 0, 1)]]} />
        <EqSplit x={1000} y={580} size={58} parts={[[T`25 + 225 =`, w(2, 'is')], [T`250`, w(2, 'fifty')]]} />
        <Chip x={1000} y={667} start={w(2, 'less')} color={OK} soft size={50}>250 &lt; 256: obtuse</Chip>
      </Win>
      <Tri sides={[4, 16, 16]} x={70} y={800} u={40} start={w(1, 'sixteen')} end={L2} />
      <Tri sides={[5, 15, 16]} x={70} y={800} u={40} start={w(2, 'fifteen')} end={endTab} />
      <Label x={260} y={520} center={false} size={48} color={MUT} start={w(2, 'less')} end={endTab}>just over 90°</Label>
      <Label x={720} y={200} center={false} size={52} weight={900} start={s0}>shortest side</Label>
      <RangeStrip x={720} y={270} w={100} h={100} fs={64} slots={fillSlots([5, 6, 7, 8, 9, 10], s0, lt(w(3, 'five')), lt(w(3, 'ten', 0, 0, 2)))} />
      <Label x={720} y={430} center={false} size={52} weight={900} start={lt(w(3, 'ten', 0, 0, 1))}>10, 10</Label>
      <PairBars x={920} y={438} a={10} b={10} start={lt(w(3, 'ten', 0, 0, 1))} />
      <Label x={720} y={530} center={false} size={52} color={C.ink} start={lt(w(3, 'closer'))}>closer pair → smaller total</Label>
      <Chip x={720} y={620} start={w(3, 'six')} color={OK} size={64}>6 more</Chip>
    </>
  );
};

// ---------- solution 1: longest 15 ----------
const SolFifteen: SceneComponent = ({ scene }) => {
  const w = mkW(scene);
  const f = useCurrentFrame();
  const endTab = at(scene, 3) + 40;
  const lt = (t: number) => Math.max(endTab, t);
  const tF = w(2, 'further');
  const bars: [number, number][] = [[6, 15], [7, 14], [8, 13]];
  return (
    <>
      <LeftStrip hot={15} hotAt={w(0, 'fifteen')} />
      <EqSplit x={70} y={330} size={68} parts={[[T`15^2 =`, w(0, 'squared')], [T`225`, w(0, 'twenty-five')]]} />
      <Win from={0} to={endTab}>
        <EqSplit x={720} y={190} size={60} parts={[[T`\text{longest } 15`, w(0, 'fifteen')], [T`,\ \text{others add to}`, w(0, 'add')], [T`21`, w(0, 'twenty-one')]]} />
        <EqSplit x={720} y={290} size={58} parts={[[T`9,\ 12`, w(1, 'nine')]]} />
        <EqSplit x={1000} y={290} size={58} color={AMB} parts={[[T`9^2 + 12^2 =`, w(1, 'eighty-one', 0, -6)], [T`81`, w(1, 'eighty-one')], [T`+\ 144`, w(1, 'forty-four')]]} />
        <EqSplit x={1000} y={370} size={58} color={AMB} parts={[[T`81 + 144 =`, w(1, 'exactly')], [T`225`, w(1, 'twenty-five')]]} />
        <Chip x={1000} y={457} start={w(2, 'ninety')} color={AMB} soft size={50}>{'= 90°, not > 90°'}</Chip>
        <Label x={720} y={557} center={false} size={50} color={C.ink} start={tF}>further apart → bigger total</Label>
        {bars.map(([a, b], k) => (
          <div key={k} style={{ position: 'absolute', left: 720, top: 630 + k * 64, display: 'flex', gap: 6, opacity: ease(f, tF + 8 + k * 8, 8) }}>
            <div style={{ width: a * 24, height: 44, borderRadius: 10, background: RED, opacity: 0.55 }} />
            <div style={{ width: b * 24, height: 44, borderRadius: 10, background: RED }} />
          </div>
        ))}
      </Win>
      <Tri sides={[9, 12, 15]} x={70} y={800} u={40} start={w(1, 'nine')} end={endTab} />
      <EqSplit x={720} y={200} size={58} parts={[[T`10,\ 11`, lt(w(3, 'ten'))]]} />
      <EqSplit x={1000} y={200} size={58} parts={[[T`10^2 + 11^2 =`, lt(w(3, 'squares'))], [T`221`, lt(w(3, 'twenty-one'))]]} />
      <Chip x={1000} y={290} start={lt(w(3, 'one', 0, 0, 1))} color={OK} soft size={50}>221 &lt; 225: obtuse</Chip>
      <Chip x={1000} y={400} start={lt(w(3, 'more'))} color={OK} size={64}>1 more</Chip>
      <Tri sides={[10, 11, 15]} x={70} y={800} u={40} start={lt(w(3, 'ten'))} />
      <Label x={420} y={440} center={false} size={48} color={MUT} start={lt(w(3, 'more'))}>just over 90°</Label>
    </>
  );
};

// ---------- solution 1: longest 14 ----------
const SolFourteen: SceneComponent = ({ scene }) => {
  const w = mkW(scene);
  return (
    <>
      <LeftStrip hot={14} hotAt={w(0, 'fourteen')} greys={[[14, w(1, 'ninety-six', 0, 8)], [13, w(1, 'thirteen')], [12, w(1, 'twelve')]]} />
      <EqSplit x={720} y={190} size={60} parts={[[T`\text{longest } 14`, w(0, 'fourteen')], [T`,\ \text{closest pair}`, w(0, 'closest')]]} />
      <EqSplit x={720} y={290} size={58} parts={[[T`11,\ 11`, w(0, 'eleven')]]} />
      <EqSplit x={1000} y={290} size={58} parts={[[T`11^2 + 11^2 =`, w(0, 'squares')], [T`242`, w(0, 'forty-two')]]} />
      <EqSplit x={70} y={330} size={68} parts={[[T`14^2 =`, w(1, 'squared')], [T`196`, w(1, 'ninety-six')]]} />
      <Chip x={1000} y={380} start={w(1, 'ninety-six', 0, 6)} color={RED} soft size={50}>242 &gt; 196: not obtuse</Chip>
      <Label x={70} y={430} center={false} size={56} weight={900} color={RED} start={w(1, 'twelve')}>✗ none</Label>
      <Tri sides={[11, 11, 14]} x={70} y={800} u={40} start={w(0, 'eleven')} />
    </>
  );
};

// ---------- solution 1: total ----------
const SolTotal: SceneComponent = ({ scene }) => {
  const w = mkW(scene);
  const L2 = at(scene, 1);
  const end = lineEnd(scene, 1);
  return (
    <>
      <Label x={960} y={190} size={52} weight={900} start={0}>longest side</Label>
      <RangeStrip x={414} y={260} w={170} h={130} fs={72}
        slots={[
          { v: 12, at: 0, cnt: ['0', w(0, 'makes')] },
          { v: 13, at: 0, cnt: ['0', w(0, 'makes')] },
          { v: 14, at: 0, cnt: ['0', w(0, 'makes')] },
          { v: 15, at: 0, cnt: ['1', w(0, 'one')], ok: w(0, 'one') },
          { v: 16, at: 0, cnt: ['6', w(0, 'six')], ok: w(0, 'six') },
          { v: 17, at: 0, cnt: ['7', w(0, 'seven')], ok: w(0, 'seven') },
        ]} />
      <EqSplit x={960} y={520} center size={88} parts={[[T`7`, w(0, 'seven')], [T`+\ 6`, w(0, 'six')], [T`+\ 1`, w(0, 'one')], [T`=\ ?`, w(0, 'makes')]]} end={L2} />
      <EqSplit x={960} y={520} center size={88} parts={[[T`7 + 6 + 1 =\ 14`, w(1, 'fourteen')]]} lastColor={OK} />
      <ChoiceRow x={455} y={700} size={64} greenAt={w(1, 'choice')} />
      <Confetti x={1560} y={560} start={L2} seed={5} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: picture ----------
const SolPicture: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = mkW(scene);
  const U = 30;
  const X0 = 480, Y0 = 235;
  const tSq = w(1, 'square');
  const tSplit = w(1, 'splits');
  const slide = ease(f, w(1, 'nineteen'), 24);
  const barY = 165 + (Y0 - 165 - 4) * slide;
  const barOp = (1 - ease(f, tSplit, 10)) * ease(f, w(0, 'short'), 10);
  const rx = (u: number) => X0 + u * U;
  const ry = (u: number) => Y0 + u * U;
  const sp = ease(f, tSplit, 18);
  const g = 3 * U;
  const rectHl = ease(f, w(3, 'rectangles'), 10);
  const sideLab = (t: number, x: number, y: number, c: number) => <Label x={x} y={y} start={t} size={48} color={c ? VIO : GRN}>{c ? 'rectangle' : 'side square'}</Label>;
  return (
    <>
      <div style={{ position: 'absolute', left: X0, top: barY, width: 19 * U, height: 64, display: 'flex', gap: 6, opacity: barOp }}>
        <div style={{ flex: 1, borderRadius: 12, background: GRN, color: '#fff', fontSize: 48, fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>short</div>
        <div style={{ flex: 1, borderRadius: 12, background: GRN, color: '#fff', fontSize: 48, fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>short</div>
      </div>
      <Label x={X0 + 19 * U + 30} y={172} center={false} size={56} weight={900} start={w(0, 'nineteen')} end={tSplit}>= 19</Label>
      <Chip x={1330} y={170} start={w(0, 'seventeen')} color={VIO} soft size={52}>longest 17</Chip>
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, tSq, 10) }}>
        <rect x={X0} y={Y0} width={19 * U} height={19 * U} fill="#fff" stroke={C.ink} strokeWidth={6} />
        <g opacity={sp}>
          <rect x={X0} y={Y0} width={g} height={g} fill={TEAL_S} stroke={GRN} strokeWidth={6} />
          <rect x={rx(3)} y={ry(3)} width={16 * U} height={16 * U} fill={TEAL_S} stroke={GRN} strokeWidth={6} />
          <rect x={rx(3)} y={Y0} width={16 * U} height={g} fill={VIO_S} stroke={VIO} strokeWidth={6 + 4 * rectHl} />
          <rect x={X0} y={ry(3)} width={g} height={16 * U} fill={VIO_S} stroke={VIO} strokeWidth={6 + 4 * rectHl} />
        </g>
      </svg>
      <Label x={X0 - 24} y={Y0 + 9.5 * U - 30} center={false} size={56} weight={900} start={w(1, 'wide')}><span style={{ position: 'absolute', right: 0, whiteSpace: 'nowrap' }}>19</span></Label>
      <Label x={X0 - 24} y={Y0 + 20} start={w(1, 'side')} size={48} color={GRN}><span style={{ position: 'absolute', right: 8, whiteSpace: 'nowrap' }}>side square</span></Label>
      {sideLab(w(1, 'squares', 0, 14), rx(3) + 8 * U, ry(3) + 8 * U - 28, 0)}
      {sideLab(w(1, 'plus', 0, 4), rx(3) + 8 * U, Y0 + 20, 1)}
      <div style={{ position: 'absolute', left: X0 + 1.5 * U - 30, top: ry(3) + 8 * U - 30, width: 60, height: 60, opacity: ease(f, w(1, 'matching'), 10) }}>
        <div style={{ position: 'absolute', left: 30, top: 30, transform: 'translate(-50%, -50%) rotate(-90deg)', whiteSpace: 'nowrap', fontSize: 48, fontWeight: 800, color: VIO }}>rectangle</div>
      </div>
      <EqSplit x={1130} y={268} size={64} parts={[[T`19^2 =`, w(2, 'nineteen')], [T`361`, w(2, 'sixty-one')]]} />
      <EqSplit x={1130} y={352} size={60} lastColor={OK} parts={[[T`\text{side squares} <`, w(2, 'side')], [T`289`, w(2, 'eighty-nine')]]} />
      <EqSplit x={1130} y={438} size={60} parts={[[T`361 - 289 =`, w(3, 'so')], [T`72`, w(3, 'seventy-two')]]} />
      <EqSplit x={1130} y={520} size={60} parts={[[T`2\ \text{rectangles} >`, w(3, 'rectangles')], [T`72`, w(3, 'seventy-two')]]} />
      <EqSplit x={1130} y={602} size={60} parts={[[T`1\ \text{rectangle} >`, w(3, 'each')], [T`36`, w(3, 'thirty-six')]]} lastColor={OK} />
      <Panel x={1130} y={705} w={700} start={w(3, 'beats')} color={VIO}><Tex tex={T`\text{short} \times \text{short} > 36`} size={56} /></Panel>
    </>
  );
};

// ---------- solution 2: products ----------
const SolProducts: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = mkW(scene);
  const L4 = at(scene, 3);
  const L8 = at(scene, 7);
  const arrow = ease(f, w(0, 'closer'), 20);
  const tick = (x: number, y: number, t: number, c: string, s = '✓') => <Label x={x} y={y} center={false} size={64} weight={900} color={c} start={t}>{s}</Label>;
  return (
    <>
      <Win from={0} to={L4}>
        <EqSplit x={80} y={190} size={58} parts={[[T`\text{longest } 17`, w(0, 'seventeen')], [T`,\ \text{beat } 36`, w(0, 'thirty-four', 0, -10)]]} />
        <EqSplit x={80} y={285} size={60} parts={[[T`2 \times 17 =`, w(0, 'two')], [T`34`, w(0, 'thirty-four')]]} />
        {tick(620, 285, w(0, 'fails'), RED, '✗')}
        <EqSplit x={80} y={380} size={60} parts={[[T`3 \times 16 =`, w(0, 'three')], [T`48`, w(0, 'forty-eight')]]} />
        {tick(620, 380, w(0, 'passes'), OK)}
        <div style={{ position: 'absolute', left: 80, top: 478, display: 'flex', alignItems: 'center', gap: 16, opacity: arrow, transform: `translateX(${(1 - arrow) * -20}px)`, fontSize: 48, fontWeight: 800, color: MUT }}>
          closer pair, bigger product
          <svg width={150} height={56} viewBox="0 0 150 56"><path d="M4 44 L128 12 M128 12 L104 10 M128 12 L116 34" stroke={MUT} strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </div>
        <EqSplit x={1000} y={190} size={58} parts={[[T`\text{longest } 16`, w(1, 'sixteen')]]} />
        <EqSplit x={1000} y={285} size={60} parts={[[T`20^2 - 256 =`, w(1, 'twenty')], [T`144`, w(1, 'forty-four')]]} />
        <Chip x={1000} y={378} start={w(1, 'seventy-two')} color={OK} soft size={50}>half: product &gt; 72</Chip>
        <EqSplit x={1000} y={485} size={60} parts={[[T`4 \times 16 =`, w(2, 'four')], [T`64`, w(2, 'sixty-four')]]} />
        {tick(1470, 485, w(2, 'fails'), RED, '✗')}
        <EqSplit x={1000} y={578} size={60} parts={[[T`5 \times 15 =`, w(2, 'five')], [T`75`, w(2, 'seventy-five')]]} />
        {tick(1470, 578, w(2, 'passes'), OK)}
      </Win>
      <Win from={L4} to={INF} dim={[L8 + 24, 0]}>
        <EqSplit x={80} y={190} size={58} parts={[[T`\text{longest } 15`, w(3, 'fifteen')]]} />
        <EqSplit x={80} y={285} size={60} parts={[[T`21^2 - 225 =`, w(3, 'twenty-one')], [T`216`, w(3, 'sixteen')]]} />
        <EqSplit x={80} y={380} size={60} parts={[[T`216 \div 2 =`, w(4, 'beat')], [T`108`, w(4, 'eight')]]} />
        <EqSplit x={80} y={475} size={60} color={AMB} parts={[[T`9 \times 12 =`, w(4, 'nine')], [T`108`, w(4, 'ties')]]} />
        <Chip x={80} y={572} start={w(4, 'right')} color={AMB} soft size={50}>tie: right angle</Chip>
        <EqSplit x={80} y={675} size={60} parts={[[T`10 \times 11`, w(4, 'ten')]]} />
        {tick(560, 675, w(4, 'passes'), OK)}
        <EqSplit x={1000} y={190} size={58} parts={[[T`\text{longest } 14`, w(5, 'fourteen')]]} />
        <EqSplit x={1000} y={285} size={60} parts={[[T`(22^2 - 196) \div 2 =`, w(5, 'fourteen', 0, 10)], [T`144`, w(5, 'forty-four')]]} />
        <EqSplit x={1000} y={380} size={60} parts={[[T`11 \times 11 =`, w(5, 'eleven')], [T`121`, w(5, 'twenty-one')]]} />
        {tick(1470, 380, w(5, 'twenty-one', 0, 8), RED, '✗')}
        <Label x={1000} y={480} center={false} size={48} color={MUT} start={w(6, 'thirteen')}>longest side</Label>
        <RangeStrip x={1000} y={545} w={110} h={90} fs={56}
          slots={[12, 13, 14].map((v) => ({ v, at: w(6, 'thirteen'), grey: v === 14 ? w(6, 'thirteen') : v === 13 ? w(6, 'thirteen', 0, 4) : w(6, 'twelve') }))} />
        <EqSplit x={1000} y={690} size={80} lastColor={OK} parts={[[T`7 + 6 + 1`, w(6, 'same')], [T`=\ 14`, w(6, 'fourteen')]]} />
      </Win>
      <Chip x={960} y={470} center start={L8 + 36} color={VIO} size={60}>When to use it</Chip>
      <Label x={960} y={580} w={1500} size={58} color={C.ink} start={w(7, 'big', 0, 4)}>big sides, messy squares → compare products instead</Label>
    </>
  );
};

// ---------- traps ----------
const KIND = (t: [number, number, number]) => (t[0] * t[0] + t[1] * t[1] === t[2] * t[2] ? 'r' : isObt(t) ? 'o' : 'a');
const TrapCard: React.FC<{ x: number; start: number; headAt: number; active: [number, number]; head: string; children: React.ReactNode }> = ({ x, start, headAt, active, head, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const dim = f >= active[0] && f < active[1] ? 1 : 0.38;
  return (
    <div style={{ position: 'absolute', left: x, top: 160, width: 440, height: 672, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 10) * dim, transform: `translateY(${(1 - ease(f, start, 12)) * 20}px)` }}>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 18, textAlign: 'center', fontSize: 96, fontWeight: 900, color: RED, lineHeight: 1, opacity: ease(f, headAt, 8), transform: `scale(${0.7 + 0.3 * pop(f, headAt)})` }}>{head}</div>
      {children}
    </div>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = mkW(scene);
  const S = [at(scene, 0), at(scene, 1), at(scene, 2), at(scene, 3), INF];
  const X = [48, 512, 976, 1440];
  const morph = ease(f, w(0, 'every'), 30);
  const tCol = w(0, 'obtuse');
  const acute = TRIS.filter((t) => KIND(t) === 'a');
  const blink = 0.55 + 0.45 * Math.sin(f / 3);
  return (
    <>
      <TrapCard x={X[0]} start={S[0]} active={[S[0], S[1]]} head="27" headAt={w(0, 'twenty-seven')}>
        <svg width={428} height={400} style={{ position: 'absolute', left: 0, top: 100 }}>
          {TRIS.map((t, i) => {
            const col = i % 5, row = Math.floor(i / 5);
            const sc = 4.6;
            const cx = 42 + col * 84, by = 52 + row * 62;
            const g = geom(t[0], t[1], t[2]);
            const tp: P[] = [[cx - (t[2] * sc) / 2, by], [cx + (t[2] * sc) / 2, by], [cx - (t[2] * sc) / 2 + g.x * sc, by - g.h * sc]];
            const gp: P[] = [[cx - 30, by], [cx + 30, by], [cx + 1, by - 38]];
            const pts = tp.map((p, k) => [gp[k][0] + (p[0] - gp[k][0]) * morph, gp[k][1] + (p[1] - gp[k][1]) * morph] as P);
            const kd = KIND(t);
            const on = f >= tCol;
            const col2 = on && kd === 'o' ? OK : on && kd === 'r' ? AMB : MUT;
            const d0 = unit(pts[2], pts[0]);
            const d1 = unit(pts[2], pts[1]);
            return (
              <g key={i} opacity={ease(f, S[0] + 4 + i, 6)}>
                <polygon points={pts.map((p) => p.join(',')).join(' ')} fill={on && kd === 'o' ? OK_S : on && kd === 'r' ? AMB_S : 'rgba(138,145,160,0.16)'} stroke={col2} strokeWidth={4} strokeLinejoin="round" />
                {on && kd === 'o' && <path d={arcOnly(pts[2], d0, d1, 12, 0)} fill="none" stroke={OK} strokeWidth={5} strokeLinecap="round" />}
              </g>
            );
          })}
        </svg>
        <Label x={220} y={482} size={48} weight={800} w={400} start={w(0, 'every')}>every triangle, obtuse or not</Label>
        <Label x={220} y={596} size={48} weight={800} color={MUT} w={400} start={w(0, 'perimeter')}>perimeter 36</Label>
      </TrapCard>
      <TrapCard x={X[1]} start={S[1]} active={[S[1], S[2]]} head="15" headAt={w(1, 'fifteen')}>
        <Tri sides={[9, 12, 15]} x={40} y={340} u={24} start={w(1, 'nine')} />
        <div style={{ position: 'absolute', left: 0, right: 0, top: 390, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 14, opacity: ease(f, w(1, 'counts'), 10) }}>
          <Tex tex="14" size={64} />
          <span style={{ position: 'relative' }}>
            <Tex tex={T`+\,1`} size={64} />
            <div style={{ position: 'absolute', left: -6, right: -6, top: '50%', height: 9, borderRadius: 5, background: RED, transform: `rotate(-6deg) scaleX(${ease(f, w(1, 'right'), 12)})`, transformOrigin: '0 50%' }} />
          </span>
          <Tex tex="=\,15" size={64} />
        </div>
        <Label x={220} y={500} size={52} weight={900} color={AMB} start={w(1, 'right')}>{'= 90°'}</Label>
        <Label x={220} y={570} size={48} weight={800} color={AMB} w={400} start={w(1, 'triangle')}>not over</Label>
      </TrapCard>
      <TrapCard x={X[2]} start={S[2]} active={[S[2], S[3]]} head="13" headAt={w(2, 'thirteen')}>
        <Label x={220} y={150} size={48} weight={800} color={MUT} start={w(2, 'stopped')}>longest side</Label>
        <RangeStrip x={22} y={230} w={118} h={90} fs={56}
          slots={[15, 16, 17].map((v) => ({ v, at: w(2, 'stopped'), cnt: v === 17 ? ['7', w(2, 'stopped', 0, 8)] as [string, number] : v === 16 ? ['6', w(2, 'stopped', 0, 12)] as [string, number] : undefined }))} />
        <div style={{ position: 'absolute', left: 19, top: 226, width: 124, height: 98, borderRadius: 18, border: `6px solid ${RED}`, boxSizing: 'border-box', opacity: f >= w(2, 'sixteen') ? blink : 0 }} />
        <div style={{ position: 'absolute', left: 0, right: 0, top: 420, display: 'flex', justifyContent: 'center', opacity: ease(f, w(2, 'stopped', 0, 18), 10) }}>
          <Tex tex={T`7 + 6 = 13`} size={64} />
        </div>
        <Label x={220} y={540} size={56} weight={900} color={RED} start={w(2, 'sixteen')}>skipped!</Label>
      </TrapCard>
      <TrapCard x={X[3]} start={S[3]} active={[S[3], INF]} head="12" headAt={w(3, 'twelve')}>
        <svg width={428} height={400} style={{ position: 'absolute', left: 0, top: 130 }}>
          {acute.map((t, i) => {
            const col = i % 3, row = Math.floor(i / 3);
            const sc = 6;
            const g = geom(t[0], t[1], t[2]);
            const x0 = 14 + col * 138 + (118 - t[2] * sc) / 2, by = 76 + row * 84;
            const pts: P[] = [[x0, by], [x0 + t[2] * sc, by], [x0 + g.x * sc, by - g.h * sc]];
            return (
              <g key={i} opacity={ease(f, w(3, 'counts') + i * 2, 6)}>
                <polygon points={pts.map((p) => p.join(',')).join(' ')} fill="rgba(138,145,160,0.16)" stroke={MUT} strokeWidth={4} strokeLinejoin="round" />
              </g>
            );
          })}
        </svg>
        <Label x={220} y={530} size={48} weight={800} color={MUT} w={400} start={w(3, 'under')}>all angles under 90°</Label>
      </TrapCard>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (p: string, sk = 0, off = 0) => wf(scene, 0, p, sk, off);
  const sp = (t: number, children: React.ReactNode) => <span style={{ opacity: ease(f, t, 10) }}>{children}</span>;
  return (
    <>
      <Chip x={60} y={175} start={0} color={GRN} size={56}>Your turn!</Chip>
      <div style={{ position: 'absolute', left: 120, top: 330, width: 1680, boxSizing: 'border-box', background: C.card, borderRadius: 32, padding: '30px 50px', fontSize: 64, fontWeight: 700, lineHeight: 1.4, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, 4, 8) }}>
        {sp(w('whole-number'), 'Whole-number sides, ')}{sp(w('perimeter'), <>perimeter <Tex tex="24" size={64} />. </>)}
        {sp(w('how'), 'How many triangles are ')}{sp(w('obtuse'), 'obtuse?')}
      </div>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={175} start={0} color={GRN} size={52}>Your turn!</Chip>
    <div style={{ position: 'absolute', left: 60, top: 300, width: 1100, boxSizing: 'border-box', background: C.card, borderRadius: 32, padding: '26px 44px', fontSize: 58, fontWeight: 700, lineHeight: 1.4, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
      Whole-number sides, perimeter <Tex tex="24" size={58} />. How many triangles are obtuse?
    </div>
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const w = mkW(scene);
  const L5 = at(scene, 4);
  const end = lineEnd(scene, 7);
  const tick = (x: number, y: number, t: number, c: string, s = '✓') => <Label x={x} y={y} center={false} size={64} weight={900} color={c} start={t}>{s}</Label>;
  return (
    <>
      <Win from={0} to={L5}>
        <EqSplit x={80} y={200} size={60} parts={[[T`\text{longest} <`, w(0, 'under')], [T`12`, w(0, 'twelve')]]} />
        <EqSplit x={80} y={295} size={60} parts={[[T`7 + 7 + 7`, w(0, 'sevens')], [T`=\ 21`, w(0, 'twenty-one')]]} />
        <Chip x={640} y={298} start={w(0, 'twenty-one', 0, 10)} color={RED} soft size={50}>too short</Chip>
        <RangeStrip x={80} y={400} w={110} h={90} fs={56} slots={[8, 9, 10, 11].map((v, i) => ({ v, at: w(0, 'least') + i * 3, hl: v === 11 ? w(1, 'eleven') : undefined }))} />
        <EqSplit x={1000} y={195} size={58} parts={[[T`\text{longest } 11`, w(1, 'eleven')]]} />
        <EqSplit x={1000} y={285} size={60} parts={[[T`13^2 - 121 =`, w(1, 'thirteen')], [T`48`, w(1, 'forty-eight')]]} />
        <EqSplit x={1000} y={375} size={60} lastColor={OK} parts={[[T`\text{product} >`, w(1, 'product')], [T`24`, w(1, 'twenty-four')]]} />
        <EqSplit x={1000} y={460} size={60} parts={[[T`2 \times 11 =`, w(2, 'two')], [T`22`, w(2, 'twenty-two')]]} />
        {tick(1450, 458, w(2, 'fails'), RED, '✗')}
        <EqSplit x={1000} y={540} size={60} parts={[[T`3 \times 10 =`, w(2, 'three')], [T`30`, w(2, 'thirty')]]} />
        {tick(1450, 538, w(2, 'passes'), OK)}
        <EqSplit x={1000} y={620} size={60} parts={[[T`4 \times 9`, w(3, 'four')]]} />
        <EqSplit x={1000} y={700} size={60} parts={[[T`5 \times 8`, w(3, 'five')]]} />
        <EqSplit x={1000} y={780} size={60} parts={[[T`6 \times 7`, w(3, 'six')]]} />
        {[620, 700, 780].map((y, k) => tick(1300, y - 2, w(3, ['four', 'five', 'six'][k], 0, 16), OK))}
        <Chip x={80} y={540} start={w(3, 'four', 0, 0, 1)} color={OK} size={56}>4 obtuse</Chip>
      </Win>
      <Win from={L5} to={INF} dim={[at(scene, 7), 0]}>
        <EqSplit x={80} y={190} size={58} parts={[[T`\text{longest } 10`, w(4, 'ten')]]} />
        <EqSplit x={80} y={285} size={60} parts={[[T`14^2 - 100 =`, w(4, 'fourteen')], [T`96`, w(4, 'ninety-six')]]} />
        <EqSplit x={80} y={380} size={60} lastColor={OK} parts={[[T`\text{product} >`, w(4, 'beat')], [T`48`, w(4, 'forty-eight')]]} />
        <EqSplit x={80} y={475} size={60} color={AMB} parts={[[T`6 \times 8 =`, w(5, 'six')], [T`48`, w(5, 'ties')]]} />
        <Chip x={80} y={572} start={w(5, 'right')} color={AMB} soft size={50}>tie: right angle</Chip>
        <EqSplit x={80} y={662} size={60} parts={[[T`7 \times 7 =`, w(5, 'seven')], [T`49`, w(5, 'forty-nine')]]} />
        {tick(560, 662, w(5, 'passes'), OK)}
        <Chip x={80} y={748} start={w(5, 'more')} color={OK} size={56}>1 more</Chip>
        <EqSplit x={1000} y={190} size={58} parts={[[T`\text{longest } 9`, w(6, 'nine')]]} />
        <EqSplit x={1000} y={285} size={60} parts={[[T`(15^2 - 81) \div 2 =`, w(6, 'nine', 0, 10)], [T`72`, w(6, 'seventy-two')]]} />
        <EqSplit x={1000} y={380} size={60} parts={[[T`7 \times 8 =`, w(6, 'seven')], [T`56`, w(6, 'fifty-six')]]} />
        {tick(1470, 380, w(6, 'fifty-six', 0, 8), RED, '✗')}
        <Label x={1000} y={490} center={false} size={48} color={MUT} start={w(6, 'fails')}>longest side</Label>
        <RangeStrip x={1000} y={555} w={110} h={90} fs={56} slots={[8, 9].map((v) => ({ v, at: w(6, 'fails'), grey: v === 8 ? w(6, 'fails', 0, 6) : undefined }))} />
      </Win>
      <EqSplit x={960} y={300} center size={120} parts={[[T`4 + 1`, w(7, 'four')], [T`=\ 5`, w(7, 'five')]]} lastColor={OK} />
      <Confetti x={960} y={500} start={w(7, 'five')} seed={11} />
      <Badge x={960} y={600} value="5" start={w(7, 'five')} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tHappy = wf(scene, 1, 'happy');
  const tTies = wf(scene, 1, 'ties');
  const theta = 125 - 35 * ease(f, tTies, wf(scene, 1, 'exactly') - tTies + 8);
  return (
    <>
      <SquaresFig x0={620} y0={625} u={50} theta={f < tTies ? 125 : theta} start={0} end={tHappy} />
      {(['>', '='] as const).map((s) => (
        <Panel key={s} x={1200} y={290} w={640} start={s === '>' ? wf(scene, 0, 'beats') : tTies} end={s === '>' ? tTies : tHappy} color={s === '>' ? OK : AMB}>
          <Tex tex={T`\text{longest}^2 ${s}`} size={56} />
          <br />
          <Tex tex={T`\text{short}^2 + \text{short}^2`} size={56} />
        </Panel>
      ))}
      <Chip x={1200} y={560} start={wf(scene, 0, 'triangle')} end={tTies} color={OK} size={60}>→ obtuse</Chip>
      <Label x={1200} y={560} center={false} w={640} size={48} color={AMB} weight={900} start={tTies} end={tHappy}>equal: exactly 90°</Label>
      <SignOff start={tHappy} text="Happy solving!" />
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
  'sol1-seventeen': SolSeventeen,
  'sol1-sixteen': SolSixteen,
  'sol1-fifteen': SolFifteen,
  'sol1-fourteen': SolFourteen,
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

// YouTube thumbnail (`<slug>-thumb`): one big obtuse triangle over a row of grey ones. No answer, no choices, no lengths.
export const Thumb: React.FC = () => {
  const g = geom(9, 10, 17);
  const u = 36;
  const x = 24, y = 470;
  const A: P = [x + g.x * u, y - g.h * u];
  const P0: P = [x, y];
  const P1: P = [x + 17 * u, y];
  const d0 = unit(A, P0);
  const d1 = unit(A, P1);
  const greys: [number, number, number][] = [[2, 17, 17], [5, 15, 16], [10, 11, 15], [4, 16, 16], [8, 14, 14]];
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Wider Than', <span key="n" style={{ color: RED }}>90°?</span>]}>
      <svg width={660} height={560} viewBox="0 0 660 560">
        {greys.map((t, i) => {
          const gg = geom(t[0], t[1], t[2]);
          const s = 6.5;
          const bx = 20 + i * 125, by = 110;
          return <polygon key={i} points={`${bx},${by} ${bx + t[2] * s},${by} ${bx + gg.x * s},${by - gg.h * s}`} fill="rgba(138,145,160,0.14)" stroke="#a9b0c0" strokeWidth={6} strokeLinejoin="round" />;
        })}
        <polygon points={`${P0} ${P1} ${A}`} fill="#fff" stroke={C.ink} strokeWidth={10} strokeLinejoin="round" />
        <path d={wedge(A, d0, d1, 80, 0)} fill={OK_S} />
        <path d={arcOnly(A, d0, d1, 80, 0)} fill="none" stroke={OK} strokeWidth={14} strokeLinecap="round" />
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
void clamp;
