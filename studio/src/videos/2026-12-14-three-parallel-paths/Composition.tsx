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

export const SLUG = '2026-12-14-three-parallel-paths';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const BLU = C.blue;
const INK = '#333';
const COL = 1240; // right column x

type V2 = [number, number];
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];
const tok = (p: string) => p.toLowerCase().split(/[^a-z0-9'-]+/).filter(Boolean);

/** Scene-relative frame of a spoken phrase in line i (word timing from words.json). `nth` = which occurrence. */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const toks = tok(phrase);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frames of a run of spoken words in order (other words in between are skipped); `after` = a phrase to start behind. */
const sq = (s: Scene, i: number, words: string, after?: string) => {
  const ws = WS(s, i);
  let cur = 0;
  if (after) {
    const toks = tok(after);
    cur = -1;
    for (let k = 0; k + toks.length <= ws.length; k++) {
      if (toks.every((t, j) => ws[k + j][0] === t)) { cur = k + toks.length; break; }
    }
    if (cur < 0) throw new Error(`after "${after}" not in line ${i} of ${s.id}`);
  }
  return tok(words).map((w) => {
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

// ---------- geometry ----------
const PA: V2 = [500, 190];
const PB: V2 = [300, 805];
const PC: V2 = [1160, 805];
const lerp = (P: V2, Q: V2, s: number): V2 => [P[0] + (Q[0] - P[0]) * s, P[1] + (Q[1] - P[1]) * s];
const dist = (P: V2, Q: V2) => Math.hypot(Q[0] - P[0], Q[1] - P[1]);
const hitV = (P: V2, d: V2, Q1: V2, Q2: V2) => {
  const ex = Q2[0] - Q1[0];
  const ey = Q2[1] - Q1[1];
  const det = d[0] * -ey - d[1] * -ex;
  return (d[0] * (Q1[1] - P[1]) - d[1] * (Q1[0] - P[0])) / det;
};
type Pts = { A: V2; B: V2; C: V2; D: V2; E: V2; F: V2; G: V2 };
/** D on AB with AD/AB = t; DE || BC, EF || AB, FG || AC (real intersections, so the legs stay parallel for any t). */
const chain = (t: number): Pts => {
  const D = lerp(PA, PB, t);
  const E = lerp(PA, PC, hitV(D, [PC[0] - PB[0], PC[1] - PB[1]], PA, PC));
  const F = lerp(PB, PC, hitV(E, [PB[0] - PA[0], PB[1] - PA[1]], PB, PC));
  const G = lerp(PA, PB, hitV(F, [PC[0] - PA[0], PC[1] - PA[1]], PA, PB));
  return { A: PA, B: PB, C: PC, D, E, F, G };
};
const OFF = 0.58; // pre-pause drawing (off-scale on purpose)
const TO = 2 / 3;
const VAR = 15 / 24;
const unit = (P: V2, Q: V2): V2 => {
  const d = dist(P, Q);
  return [(Q[0] - P[0]) / d, (Q[1] - P[1]) / d];
};
// outward normals of the sides (away from the triangle)
const NAB: V2 = [-unit(PA, PB)[1], unit(PA, PB)[0]];
const NAC: V2 = [unit(PA, PC)[1], -unit(PA, PC)[0]];
const NBC: V2 = [0, 1];
// bracket lanes outside AB: 1 = closest
const O1 = 60;
const O2 = 140;
const O3 = 250;

const mix = (a: number, b: number, k: number) => a + (b - a) * k;
const tMorph = (f: number, start: number, from: number, to: number, dur = 36) => mix(from, to, ease(f, start, dur));

// ---------- svg layer ----------
const Svg: React.FC<{ children: React.ReactNode; op?: number }> = ({ children, op = 1 }) => (
  <svg style={{ position: 'absolute', left: 0, top: 0, opacity: op }} width={1920} height={1080} viewBox="0 0 1920 1080">
    {children}
  </svg>
);
const bump = (f: number, s: number, dur = 26) => (f < s ? 0 : Math.sin(Math.PI * Math.min(1, (f - s) / dur)));
const poly = (...P: V2[]) => P.map((q) => q.join(',')).join(' ');

const I: React.FC<{ children: React.ReactNode }> = ({ children }) => <span style={{ fontStyle: 'italic', fontWeight: 900 }}>{children}</span>;

type PtName = 'A' | 'B' | 'C' | 'D' | 'E' | 'F' | 'G';
const ALL: Record<PtName, number> = { A: 0, B: 0, C: 0, D: 0, E: 0, F: 0, G: 0 };
const LOFF: Record<PtName, V2> = {
  A: [52, -30],
  B: [-50, 0],
  C: [40, 18],
  D: [38, 40],
  E: [50, -12],
  F: [-18, -62],
  G: [48, -28],
  };

type FigProps = {
  p: Pts;
  legsFrom?: number; // frame the path starts drawing (-1e9 = already drawn)
  legDur?: number;
  labels?: Partial<Record<PtName, number>>;
  flash?: [number, number, number];
  chev?: [number, number, number];
  pulse?: number[]; // frames at which the chevrons pulse
  dots?: boolean;
};

const Chev: React.FC<{ P: V2; Q: V2; n: number; start: number; pulse?: number[] }> = ({ P, Q, n, start, pulse = [] }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const m = lerp(P, Q, 0.5);
  const d = unit(P, Q);
  const ang = (Math.atan2(d[1], d[0]) * 180) / Math.PI;
  const k = 1 + 0.5 * Math.max(0, ...pulse.map((s) => bump(f, s, 28)));
  return (
    <g transform={`translate(${m[0]} ${m[1]}) rotate(${ang}) scale(${k * pop(f, start)})`} opacity={ease(f, start, 6)}>
      {Array.from({ length: n }, (_, i) => (
        <path key={i} d="M -8 -15 L 8 0 L -8 15" fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" transform={`translate(${(i - (n - 1) / 2) * 20} 0)`} />
      ))}
    </g>
  );
};

const Fig: React.FC<FigProps> = ({ p, legsFrom = -INF, legDur = 27, labels = ALL, flash = [INF, INF, INF], chev = [INF, INF, INF], pulse = [], dots = true }) => {
  const f = useCurrentFrame();
  const { A, B, C: Cc, D, E, F, G } = p;
  const legs: [V2, V2][] = [[D, E], [E, F], [F, G]];
  const prog = legs.map((_, k) => Math.max(0, Math.min(1, (f - (legsFrom + k * legDur)) / legDur)));
  const names: PtName[] = ['A', 'B', 'C', 'D', 'E', 'F', 'G'];
  return (
    <>
      <Svg>
        <polygon points={poly(A, B, Cc)} fill="none" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        {legs.map(([P, Q], k) => {
          const fl = bump(f, flash[k]);
          const end = lerp(P, Q, prog[k]);
          if (prog[k] <= 0) return null;
          return (
            <g key={k}>
              {fl > 0 && <line x1={P[0]} y1={P[1]} x2={end[0]} y2={end[1]} stroke={AMB} strokeWidth={8 + 22 * fl} strokeOpacity={0.45 * fl} strokeLinecap="round" />}
              <line x1={P[0]} y1={P[1]} x2={end[0]} y2={end[1]} stroke={GRN} strokeWidth={8} strokeLinecap="round" />
            </g>
          );
        })}
        {dots && (
          <>
            {prog[0] > 0 && <circle cx={D[0]} cy={D[1]} r={11} fill={GRN} stroke="#fff" strokeWidth={3} />}
            {prog[0] >= 1 && <circle cx={E[0]} cy={E[1]} r={11} fill={GRN} stroke="#fff" strokeWidth={3} />}
            {prog[1] >= 1 && <circle cx={F[0]} cy={F[1]} r={11} fill={GRN} stroke="#fff" strokeWidth={3} />}
            {prog[2] >= 1 && <circle cx={G[0]} cy={G[1]} r={11} fill={GRN} stroke="#fff" strokeWidth={3} />}
          </>
        )}
        <Chev P={D} Q={E} n={1} start={chev[0]} pulse={pulse} />
        <Chev P={PB} Q={lerp(PB, PC, 0.4)} n={1} start={chev[0]} pulse={pulse} />
        <Chev P={E} Q={F} n={2} start={chev[1]} pulse={pulse} />
        <Chev P={lerp(PA, PB, 0.02)} Q={lerp(PA, PB, 0.3)} n={2} start={chev[1]} pulse={pulse} />
        <Chev P={lerp(G, F, 0.5)} Q={F} n={3} start={chev[2]} pulse={pulse} />
        <Chev P={lerp(PA, PC, 0.14)} Q={lerp(PA, PC, 0.5)} n={3} start={chev[2]} pulse={pulse} />
      </Svg>
      {names.map((n) => {
        const s = labels[n];
        if (s === undefined || f < s) return null;
        const P = p[n];
        const o = LOFF[n];
        return (
          <div key={n} style={{ position: 'absolute', left: P[0] + o[0], top: P[1] + o[1], transform: 'translate(-50%, -50%)', fontSize: 56, fontWeight: 900, fontStyle: 'italic', color: VIO, opacity: ease(f, s, 8), lineHeight: 1 }}>
            {n}
          </div>
        );
      })}
    </>
  );
};

const Shade: React.FC<{ pts: V2[]; color: string; start: number; end?: number; border?: string; dash?: boolean }> = ({ pts, color, start, end = INF, border, dash }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const o = ease(f, start, 12) * (1 - ease(f, end - 8, 8));
  return (
    <Svg op={o}>
      <polygon points={poly(...pts)} fill={color} stroke={border ?? 'none'} strokeWidth={5} strokeDasharray={dash ? '14 10' : undefined} strokeLinejoin="round" />
    </Svg>
  );
};

/** A faint copy of a triangle that shrinks about `pivot` onto its small copy (similar triangles, shown). */
const Ghost: React.FC<{ pivot: V2; k: number; start: number; dur?: number; end?: number; color: string }> = ({ pivot, k, start, dur = 32, end = INF, color }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const s = mix(1, k, ease(f, start, dur));
  const q = [PA, PB, PC].map((X) => lerp(pivot, X, s));
  return (
    <Svg op={ease(f, start, 6) * (1 - ease(f, end - 8, 8))}>
      <polygon points={poly(q[0], q[1], q[2])} fill="none" stroke={color} strokeWidth={5} strokeDasharray="16 10" strokeLinejoin="round" />
    </Svg>
  );
};

/** A bracket beside a side, `o` px outside it, with a label centred `lo` px further out. */
const Br: React.FC<{ P: V2; Q: V2; n: V2; o: number; lo?: number; lt?: number; color: string; start: number; end?: number; label?: React.ReactNode; labelAt?: number; thick?: number }> = ({
  P, Q, n, o, lo = 42, lt = 0.5, color, start, end = INF, label, labelAt, thick = 7,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const op = ease(f, start, 10) * (1 - ease(f, end - 8, 8));
  const a: V2 = [P[0] + n[0] * o, P[1] + n[1] * o];
  const b: V2 = [Q[0] + n[0] * o, Q[1] + n[1] * o];
  const k = 1 + 0 * pop(f, start);
  const tk = 13;
  const m: V2 = [mix(a[0], b[0], lt) + n[0] * lo, mix(a[1], b[1], lt) + n[1] * lo];
  const la = labelAt ?? start;
  const draw = ease(f, start, 14);
  const bEnd: V2 = [a[0] + (b[0] - a[0]) * draw, a[1] + (b[1] - a[1]) * draw];
  return (
    <>
      <Svg op={op}>
        <line x1={a[0]} y1={a[1]} x2={bEnd[0]} y2={bEnd[1]} stroke={color} strokeWidth={thick} strokeLinecap="round" />
        <line x1={a[0] - n[0] * tk} y1={a[1] - n[1] * tk} x2={a[0] + n[0] * tk} y2={a[1] + n[1] * tk} stroke={color} strokeWidth={thick} strokeLinecap="round" />
        {draw > 0.95 && <line x1={b[0] - n[0] * tk} y1={b[1] - n[1] * tk} x2={b[0] + n[0] * tk} y2={b[1] + n[1] * tk} stroke={color} strokeWidth={thick} strokeLinecap="round" />}
      </Svg>
      {label !== undefined && f >= la && (
        <div style={{ position: 'absolute', left: m[0], top: m[1], transform: `translate(-50%, -50%) scale(${k * Math.min(1.1, pop(f, la))})`, whiteSpace: 'nowrap', fontSize: 56, fontWeight: 900, color, opacity: op * ease(f, la, 6), lineHeight: 1 }}>
          {label}
        </div>
      )}
    </>
  );
};
const fr = (a: number, b: number, tail = '') => T`\dfrac{${a}}{${b}}${tail}`;

/** Walker dot along D -> E -> F -> G with rings at the turns. */
const Walker: React.FC<{ p: Pts; start: number; dur: number }> = ({ p, start, dur }) => {
  const f = useCurrentFrame();
  const L = [dist(p.D, p.E), dist(p.E, p.F), dist(p.F, p.G)];
  const tot = L[0] + L[1] + L[2];
  const u = Math.max(0, Math.min(1, (f - start) / dur)) * tot;
  const cum = [L[0], L[0] + L[1], tot];
  const seg = u <= cum[0] ? 0 : u <= cum[1] ? 1 : 2;
  const base = seg === 0 ? 0 : cum[seg - 1];
  const legs: [V2, V2][] = [[p.D, p.E], [p.E, p.F], [p.F, p.G]];
  const pos = lerp(legs[seg][0], legs[seg][1], (u - base) / L[seg]);
  const tE = start + (cum[0] / tot) * dur;
  const tF = start + (cum[1] / tot) * dur;
  const tG = start + dur;
  if (f < start - 2 || f > tG + 40) return null;
  const vis = ease(f, start - 2, 6) * (1 - ease(f, tG + 26, 12));
  return (
    <Svg op={vis}>
      {[[p.E, tE], [p.F, tF]].map(([P, s], i) => {
        const b = bump(f, s as number, 24);
        return b > 0 ? <circle key={i} cx={(P as V2)[0]} cy={(P as V2)[1]} r={18 + 26 * b} fill="none" stroke={AMB} strokeWidth={6} strokeOpacity={1 - 0.5 * b} /> : null;
      })}
      {(() => {
        const b = bump(f, tG, 30);
        return b > 0 ? <circle cx={p.G[0]} cy={p.G[1]} r={20 + 30 * b} fill="none" stroke={VIO} strokeWidth={7} /> : null;
      })()}
      <circle cx={pos[0]} cy={pos[1]} r={17} fill={AMB} stroke="#fff" strokeWidth={5} />
    </Svg>
  );
};

// ---------- text blocks ----------
type Part = [string, number];
/** Several KaTeX parts on one baseline, each fading in at its own frame (a total shows only when said). */
const Row: React.FC<{ x?: number; y: number; parts: Part[]; size?: number; color?: string; lastColor?: string; end?: number }> = ({
  x = COL, y, parts, size = 56, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 12, alignItems: 'center', opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)` }}>
          <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} />
        </span>
      ))}
    </div>
  );
};

const Say: React.FC<{ x?: number; y: number; start: number; end?: number; size?: number; color?: string; w?: number; center?: boolean; weight?: number; children: React.ReactNode }> = ({
  x = COL, y, start, end = INF, size = 52, color = C.ink, w = 640, center = false, weight = 800, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, textAlign: center ? 'center' : 'left', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)), transform: `translateY(${(1 - ease(f, start, 12)) * 14}px)` }}>
      {children}
    </div>
  );
};

const Chip: React.FC<{ x?: number; y: number; start: number; end?: number; color: string; size?: number; soft?: boolean; children: React.ReactNode }> = ({
  x = COL, y, start, end = INF, color, size = 52, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `scale(${Math.min(1.08, pop(f, start))})`, transformOrigin: '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'inline-flex', alignItems: 'center',
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : '4px solid transparent', borderRadius: 999, padding: '6px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: ease(f, from, 10) * (1 - ease(f, to - 8, 8)) }}>{children}</div>;
};

const Strike: React.FC<{ x: number; y: number; w: number; start: number }> = ({ x, y, w, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-2deg)', transformOrigin: '0 50%' }} />;
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- question card + five value chips (no letters: A-E are the figure's points) ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; m?: number[]; start?: number }> = ({ x = COL, y = 118, w, m = [], start = 0 }) => {
  const f = useCurrentFrame();
  const g = (i: number) => m[i] ?? INF;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 28px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 700, lineHeight: 1.28, ...fadeUp(f, start, 8) }}>
      In triangle <I>ABC</I>, {mk(g(0), <><I>AB</I> = 27</>)}. Point <I>D</I> is on <I>AB</I> with {mk(g(1), <><I>AD</I> = 18</>)}. Segment {mk(g(2), <><I>DE</I> is parallel to <I>BC</I></>)} with <I>E</I> on <I>AC</I>. Then {mk(g(3), <><I>EF</I> is parallel to <I>AB</I></>)} with <I>F</I> on <I>BC</I>, and {mk(g(4), <><I>FG</I> is parallel to <I>AC</I></>)} with <I>G</I> on <I>AB</I>. {mk(g(5), <>What is <I>DG</I>?</>)}
    </div>
  );
};
const CHOICES = ['3', '6', '9', '12', '18'];
const ChoiceRow: React.FC<{ x?: number; y: number; pulses?: number[]; greenAt?: number; start?: number; end?: number }> = ({ x = COL, y, pulses = [], greenAt = INF, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 14, whiteSpace: 'nowrap', opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const pl = pulses[i] === undefined ? 0 : bump(f, pulses[i]);
        const green = i === 2 && f >= greenAt;
        return (
          <div key={i} style={{ whiteSpace: 'nowrap', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : pl > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 22px', fontSize: 52, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * pl) * (green ? Math.min(1.12, pop(f, greenAt)) : 1)})` }}>
            {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

/** The three side-length brackets outside AB that the question scenes share. */
const Lengths: React.FC<{ p: Pts; ab: string; ad: string; abAt: number; adAt: number; qAt?: number; qEnd?: number; adEnd?: number; adFrom?: number; skipQ?: boolean }> = ({
  p, ab, ad, abAt, adAt, qAt = INF, qEnd = INF, adEnd = INF, skipQ = false,
}) => (
  <>
    <Br P={PA} Q={PB} n={NAB} o={O3} color={C.muted} start={abAt} label={ab} />
    <Br P={PA} Q={p.D} n={NAB} o={O2} color={VIO} start={adAt} end={adEnd} label={ad} />
    {!skipQ && <Br P={p.G} Q={p.D} n={NAB} o={O1} color={RED} start={qAt} end={qEnd} label="?" />}
  </>
);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const p = chain(OFF);
  const s0 = wf(scene, 0, 'walks');
  const q = wf(scene, 0, 'where');
  const gp = bump(f, q, 40);
  return (
    <>
      <Fig p={p} legsFrom={s0} legDur={27} labels={{}} />
      <Walker p={p} start={s0} dur={81} />
      {f >= q && (
        <div style={{ position: 'absolute', left: p.G[0] + 48, top: p.G[1] - 32, transform: `translate(-50%, -50%) scale(${1 + 0.25 * gp})`, fontSize: 110, fontWeight: 900, color: VIO, opacity: ease(f, q, 8) }}>?</div>
      )}
      <Say y={300} start={wf(scene, 0, 'maeve')} size={66} center x={1560 - 320} color={GRN} weight={900}>Maeve&apos;s walk</Say>
      <Say y={470} start={q} size={74} center x={1560 - 320} color={VIO} weight={900}>Where does she stop?</Say>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const p = chain(OFF);
  const [a, b, c] = sq(scene, 1, 'a b c', 'triangle');
  const dE = wf(scene, 2, 'parallel');
  const eF = wf(scene, 3, 'parallel');
  const fG = wf(scene, 4, 'parallel');
  const marks = [wf(scene, 1, 'twenty-seven'), wf(scene, 2, 'eighteen'), dE, eF, fG, wf(scene, 4, 'how long')];
  const pulses = sq(scene, 5, 'three six nine twelve eighteen');
  return (
    <>
      <Fig p={p} labels={{ A: a, B: b, C: c, D: wf(scene, 2, 'point d', 1), E: wf(scene, 2, 'd e', 1), F: wf(scene, 3, 'e f', 1), G: wf(scene, 4, 'f g', 1) }} flash={[dE, eF, fG]} chev={[dE, eF, fG]} />
      <Lengths p={p} ab="27" ad="18" abAt={marks[0]} adAt={marks[1]} qAt={marks[5]} />
      <QCard w={640} m={marks} />
      <ChoiceRow y={742} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const p = chain(OFF);
  const s = wf(scene, 0, 'starts');
  const e = wf(scene, 0, 'lands');
  return (
    <>
      <Fig p={p} labels={ALL} chev={[0, 0, 0]} />
      <Lengths p={p} ab="27" ad="18" abAt={wf(scene, 1, 'a b')} adAt={wf(scene, 1, 'a d')} qAt={wf(scene, 1, 'gap')} />
      <Walker p={p} start={s} dur={e - s} />
      <Say y={150} start={wf(scene, 1, 'we know')} size={60} weight={900}>What we know</Say>
      <Row y={250} parts={[[T`AB = 27`, wf(scene, 1, 'a b')]]} />
      <Row y={350} parts={[[T`AD = 18`, wf(scene, 1, 'a d')]]} />
      <Say y={470} start={wf(scene, 1, 'we want')} size={64} color={VIO} weight={900}>Goal: <I>DG</I> = ?</Say>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => {
  const p = chain(OFF);
  return (
    <>
      <QCard x={970} y={90} w={910} />
      <ChoiceRow x={60} y={110} />
      <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transform: 'translate(40px, 162px) scale(0.8)', transformOrigin: '0 0' }}>
        <Fig p={p} labels={ALL} chev={[0, 0, 0]} />
        <Lengths p={p} ab="27" ad="18" abAt={0} adAt={0} qAt={0} />
      </div>
      <Countdown scene={scene} seconds={5} x={1425} y={738} tick={TICK} />
    </>
  );
};

// ---------- solution 1 ----------
const SolDE: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m0 = wf(scene, 0, 'redrawn');
  const p = chain(tMorph(f, m0, OFF, TO));
  const sh = wf(scene, 1, 'shrunk');
  const l = (i: number, ph: string, sk = 0, nth = 0) => wf(scene, i, ph, sk, 0, nth);
  return (
    <>
      <Shade pts={[p.A, p.D, p.E]} color="rgba(12,194,129,0.20)" start={l(1, 'triangle')} />
      <Fig p={p} labels={ALL} chev={[0, 0, 0]} />
      <Ghost pivot={PA} k={TO} start={sh} color={GRN} />
      <Lengths p={p} ab="27" ad="18" abAt={0} adAt={0} skipQ />
      <Br P={PA} Q={p.E} n={NAC} o={84} lo={100} lt={0.5} color={VIO} start={l(3, 'a e')} label={<Tex tex={fr(2, 3, 'AC')} size={52} color={VIO} />} labelAt={l(3, 'two thirds', 0, 1)} />
      <Br P={p.E} Q={PC} n={NAC} o={84} lo={100} lt={0.3} color={AMB} start={l(4, 'last third')} label={<Tex tex={fr(1, 3, 'AC')} size={52} color={AMB} />} labelAt={l(4, 'third')} />
      <Chip y={140} start={l(0, 'to scale')} color={VIO} soft>to scale</Chip>
      <Say y={250} start={sh} size={52}><I>ADE</I> is a shrunk copy of <I>ABC</I></Say>
      <Row y={430} parts={[[T`AD : AB =`, l(2, 'a d')], [T`18`, l(2, 'eighteen')], [T`: 27`, l(2, 'twenty-seven')]]} />
      <Row y={530} parts={[[T`\dfrac{18}{27} =`, l(2, "that's")], [T`\dfrac{2}{3}`, l(2, 'two')]]} />
    </>
  );
};

const SolEF: SceneComponent = ({ scene }) => {
  const p = chain(TO);
  const l = (i: number, ph: string, sk = 0, nth = 0) => wf(scene, i, ph, sk, 0, nth);
  return (
    <>
      <Shade pts={[p.E, p.F, PC]} color="rgba(123,97,255,0.20)" start={l(0, 'triangle')} />
      <Fig p={p} labels={ALL} chev={[0, 0, 0]} />
      <Lengths p={p} ab="27" ad="18" abAt={0} adAt={0} skipQ />
      <Br P={p.E} Q={PC} n={NAC} o={84} lo={44} color={AMB} start={l(1, 'c e')} />
      <Br P={p.F} Q={PC} n={NBC} o={22} color={AMB} start={l(1, 'c f')} />
      <Br P={PB} Q={p.F} n={NBC} o={22} color={VIO} start={l(2, 'two thirds')} />
      <Say y={140} start={l(0, 'shrunk')} size={52}><I>EFC</I>: a shrunk copy, from corner <I>C</I></Say>
      <Row y={280} parts={[[T`CE =`, l(1, 'c e')], [fr(1, 3, 'CA'), l(1, 'one third')]]} />
      <Row y={435} parts={[[T`CF =`, l(1, 'c f')], [fr(1, 3, 'CB'), l(1, 'one third', 0, 1)]]} />
      <Row y={590} parts={[[T`BF =`, l(2, 'leaves')], [fr(2, 3, 'BC'), l(2, 'thirds')]]} />
    </>
  );
};

const SolFG: SceneComponent = ({ scene }) => {
  const p = chain(TO);
  const l = (i: number, ph: string, sk = 0, nth = 0) => wf(scene, i, ph, sk, 0, nth);
  const L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4), L5 = at(scene, 5);
  const end = lineEnd(scene, 5);
  const nine = l(5, 'nine');
  const ad2 = l(4, 'eighteen');
  return (
    <>
      <Shade pts={[PB, p.G, p.F]} color="rgba(60,131,246,0.20)" start={l(0, 'triangle')} />
      <Fig p={p} labels={ALL} chev={[0, 0, 0]} />
      <Br P={PA} Q={PB} n={NAB} o={O3} color={C.muted} start={0} label="27" />
      <Br P={PA} Q={p.D} n={NAB} o={O2} color={VIO} start={0} end={l(2, 'g sits')} label="18" />
      <Br P={PA} Q={p.D} n={NAB} o={O2} color={VIO} start={l(4, 'd')} label="18" labelAt={ad2} />
      <Br P={PB} Q={p.F} n={NBC} o={22} color={BLU} start={l(1, 'b f')} end={L2} />
      <Br P={p.G} Q={PB} n={NAB} o={O2} color={BLU} start={l(2, 'g sits')} end={L4} label="18" labelAt={l(2, 'eighteen', 0, 1)} />
      <Br P={PA} Q={p.G} n={NAB} o={O1} color={AMB} start={l(3, 'a g')} label="9" labelAt={l(3, 'nine', 0, 1)} />
      <Br P={p.G} Q={p.D} n={NAB} o={O1} color={RED} start={l(4, 'subtract')} end={L5} label="?" />
      <Br P={p.G} Q={p.D} n={NAB} o={O1} color={OK} start={nine} label="9" thick={9} />
      <Win from={0} to={L3}>
        <Say y={140} start={l(0, 'shrunk')} size={52}><I>GBF</I>: a shrunk copy, from corner <I>B</I></Say>
        <Row y={275} parts={[[T`BF =`, l(1, 'b f')], [fr(2, 3, 'BC'), l(1, 'two')]]} />
        <Row y={430} parts={[[T`BG =`, l(1, 'b g')], [fr(2, 3, 'BA'), l(1, 'two', 0, 1)]]} />
        <Row y={590} parts={[[fr(2, 3), l(2, 'two')], [T`\times 27 =`, l(2, 'twenty-seven')], [T`18`, l(2, 'eighteen')]]} />
      </Win>
      <Win from={L3} to={INF}>
        <Row y={170} parts={[[T`27 -`, l(3, 'twenty-seven')], [T`18 =`, l(3, 'eighteen')], [T`9`, l(3, 'nine')]]} />
        <Row y={280} parts={[[T`AG =`, l(3, 'a g')], [T`9`, l(3, 'nine', 0, 1)]]} />
      </Win>
      <Row y={400} parts={[[T`DG =`, l(4, 'subtract')], [T`18 - 9`, wf(scene, 4, 'subtract', 0, 6)]]} />
      <Row y={520} parts={[[T`DG = 9`, nine]]} size={72} color={OK} />
      <ChoiceRow y={720} start={L4} greenAt={nine} />
      <Confetti x={1700} y={650} start={end} seed={14} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const p = chain(TO);
  const l = (i: number, ph: string, sk = 0, nth = 0) => wf(scene, i, ph, sk, 0, nth);
  const L2 = at(scene, 2), L5 = at(scene, 5), L7 = at(scene, 7);
  const pg = l(0, 'shape');
  const pulse = [pg + 20, l(1, 'a g')];
  const ag = l(1, 'a g');
  return (
    <>
      <Shade pts={[PA, p.G, p.F, p.E]} color="rgba(123,97,255,0.16)" start={pg} end={L2} border={VIO} />
      <Shade pts={[p.E, p.F, PC]} color="rgba(123,97,255,0.22)" start={l(4, 'corner')} />
      <Ghost pivot={PC} k={1 / 3} start={l(4, 'one third size')} color={VIO} />
      <Fig p={p} labels={ALL} chev={[0, 0, 0]} pulse={pulse} />
      {/* AG and EF glow together */}
      <Svg op={ease(useCurrentFrame(), ag, 10) * (1 - ease(useCurrentFrame(), L2 - 8, 8)) * (useCurrentFrame() >= ag ? 1 : 0)}>
        <line x1={PA[0]} y1={PA[1]} x2={p.G[0]} y2={p.G[1]} stroke={AMB} strokeWidth={14} strokeLinecap="round" />
        <line x1={p.E[0]} y1={p.E[1]} x2={p.F[0]} y2={p.F[1]} stroke={AMB} strokeWidth={14} strokeLinecap="round" />
      </Svg>
      <Br P={PA} Q={PB} n={NAB} o={O3} color={C.muted} start={l(2, 'twenty-seven')} label="27" />
      <Br P={PA} Q={p.D} n={NAB} o={O2} color={VIO} start={l(2, 'a d')} label="18" labelAt={l(2, 'eighteen')} />
      <Br P={p.D} Q={PB} n={NAB} o={O2} color={AMB} start={l(2, 'd b')} label="9" labelAt={l(2, 'nine')} />
      <Br P={p.E} Q={PC} n={NAC} o={84} lo={100} lt={0.3} color={AMB} start={l(3, 'c e')} label={<Tex tex={fr(1, 3, 'CA')} size={52} color={AMB} />} labelAt={l(3, 'one third')} />
      <Br P={PA} Q={p.G} n={NAB} o={O1} color={AMB} start={l(5, 'a g')} label="9" labelAt={l(5, 'nine')} />
      <Br P={p.G} Q={p.D} n={NAB} o={O1} color={OK} start={l(6, 'd g')} label="9" labelAt={l(6, 'nine', 0, 2)} thick={9} />
      <Win from={0} to={L5}>
        <Row y={130} parts={[[T`AG =`, l(1, 'a g')], [T`EF`, l(1, 'e f')]]} />
        <Row y={215} parts={[[T`27 -`, l(2, 'twenty-seven')], [T`18 =`, l(2, 'eighteen')], [T`9`, l(2, 'nine')]]} />
        <Row y={295} parts={[[T`9 = \dfrac{1}{3}`, l(2, 'one third')], [T`\times 27`, l(2, 'a b', 0, 1)]]} />
        <Row y={460} parts={[[fr(1, 3), l(4, 'one third', 0, 1)], [T`\times 27 =`, l(4, 'twenty-seven')], [T`9`, l(4, 'nine')]]} />
        <Row y={635} parts={[[T`EF =`, l(4, 'e f')], [T`9`, l(4, 'nine')]]} />
      </Win>
      <Chip y={250} start={l(5, 'equal')} end={L7} color={AMB}>equal end pieces</Chip>
      <Row y={420} end={L7} parts={[[T`27 -`, l(6, 'twenty-seven')], [T`9 -`, l(6, 'nine')], [T`9 =`, l(6, 'nine', 0, 1)], [T`9`, l(6, 'nine', 0, 2)]]} />
      <Say y={220} start={l(7, 'when', 0, 1)} size={56} color={VIO} weight={900}>When parallel lines make parallelograms: equal sides for free</Say>
    </>
  );
};

// ---------- traps ----------
const TrapCard: React.FC<{ y: number; h: number; start: number; end: number; value: string; vy?: number; children: React.ReactNode }> = ({ y, h, start, end, value, vy = 10, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const o = ease(f, start, 8) * (1 - 0.55 * ease(f, end, 10));
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: o }}>
      <div style={{ position: 'absolute', left: COL, top: y, width: 640, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 28, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }} />
      <div style={{ position: 'absolute', left: COL + 28, top: y + vy, fontSize: 64, fontWeight: 900, color: RED, lineHeight: 1.1 }}>{value}</div>
      {children}
    </div>
  );
};
const TrapNote: React.FC<{ x?: number; y: number; start: number; children: React.ReactNode }> = ({ x = COL + 28, y, start, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: x, top: y, fontSize: 48, fontWeight: 800, color: RED, whiteSpace: 'nowrap', opacity: ease(f, start, 8) }}>{children}</div>;
};

const Traps: SceneComponent = ({ scene }) => {
  const p = chain(TO);
  const l = (i: number, ph: string, sk = 0, nth = 0) => wf(scene, i, ph, sk, 0, nth);
  const S = [at(scene, 0), at(scene, 1), at(scene, 2), at(scene, 3)];
  const Y = [125, 245, 435, 625];
  const H = [100, 170, 170, 170];
  const RX = COL + 130;
  return (
    <>
      <Fig p={p} labels={ALL} chev={[0, 0, 0]} />
      <Br P={PA} Q={PB} n={NAB} o={O3} color={C.muted} start={0} label="27" />
      <Br P={p.G} Q={PB} n={NAB} o={O2} color={RED} start={l(0, 'b g')} end={S[1]} label="18" />
      <Br P={p.D} Q={PB} n={NAB} o={O2} color={RED} start={l(3, 'd b')} label="9" lo={50} labelAt={l(3, 'nine')} />
      <TrapCard y={Y[0]} h={H[0]} start={S[0]} end={S[1]} value="18" vy={14}>
        <TrapNote x={COL + 130} y={Y[0] + 24} start={l(0, 'b g')}>that&apos;s <I>BG</I>, not <I>DG</I></TrapNote>
      </TrapCard>
      <TrapCard y={Y[1]} h={H[1]} start={S[1]} end={S[2]} value="12" vy={14}>
        <Row x={RX} y={Y[1] + 14} size={60} color={RED} parts={[[T`2/3`, l(1, 'two thirds')], [T`\times 18`, l(1, 'eighteen')], [T`= 12`, wf(scene, 1, 'eighteen', 0, 12)]]} />
        <TrapNote x={COL + 540} y={Y[1] + 92} start={l(1, 'instead')}>✗</TrapNote>
        <TrapNote y={Y[1] + 98} start={l(1, 'a b')}>should be of <I>AB</I></TrapNote>
      </TrapCard>
      <TrapCard y={Y[2]} h={H[2]} start={S[2]} end={S[3]} value="6" vy={14}>
        <Row x={RX} y={Y[2] + 14} size={60} color={RED} parts={[[T`1/3`, l(2, 'one third')], [T`\times 18`, l(2, 'eighteen')], [T`= 6`, wf(scene, 2, 'eighteen', 0, 12)]]} />
        <TrapNote x={COL + 540} y={Y[2] + 92} start={l(2, 'instead')}>✗</TrapNote>
        <TrapNote y={Y[2] + 98} start={l(2, 'twenty-seven')}>use 27</TrapNote>
      </TrapCard>
      <TrapCard y={Y[3]} h={H[3]} start={S[3]} end={INF} value="3" vy={14}>
        <Row x={RX} y={Y[3] + 14} size={60} color={RED} parts={[[T`1/3`, l(3, 'one third')], [T`\times 9`, l(3, 'nine')], [T`= 3`, wf(scene, 3, 'nine', 0, 12)]]} />
        <TrapNote x={COL + 540} y={Y[3] + 92} start={wf(scene, 3, 'nine', 0, 22)}>✗</TrapNote>
        <TrapNote y={Y[3] + 98} start={l(3, 'd b')}>that&apos;s <I>DB</I></TrapNote>
      </TrapCard>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const p = chain(OFF);
  return (
    <>
      <Fig p={p} labels={ALL} chev={[0, 0, 0]} />
      <Br P={PA} Q={PB} n={NAB} o={O3} color={C.muted} start={wf(scene, 0, 'twenty-four')} label="24" />
      <Br P={PA} Q={p.D} n={NAB} o={O2} color={VIO} start={wf(scene, 0, 'fifteen')} label="15" />
      <Br P={p.G} Q={p.D} n={NAB} o={O1} color={RED} start={wf(scene, 1, 'd g')} label="?" />
      <Chip y={150} start={0} color={GRN} size={60}>Your turn!</Chip>
      <Say y={330} start={wf(scene, 1, 'd g')} size={80} color={VIO} weight={900}><I>DG</I> = ?</Say>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => {
  const p = chain(OFF);
  return (
    <>
      <Fig p={p} labels={ALL} chev={[0, 0, 0]} />
      <Br P={PA} Q={PB} n={NAB} o={O3} color={C.muted} start={0} label="24" />
      <Br P={PA} Q={p.D} n={NAB} o={O2} color={VIO} start={0} label="15" />
      <Br P={p.G} Q={p.D} n={NAB} o={O1} color={RED} start={0} label="?" />
      <Chip y={140} start={0} color={GRN} size={56}>Your turn!</Chip>
      <Countdown scene={scene} seconds={5} x={1600} y={620} tick={TICK} />
    </>
  );
};

const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const p = chain(tMorph(f, 4, OFF, VAR));
  const l = (i: number, ph: string, sk = 0, nth = 0) => wf(scene, i, ph, sk, 0, nth);
  const L2 = at(scene, 2);
  const end = lineEnd(scene, 4);
  const six = l(4, 'six');
  return (
    <>
      <Fig p={p} labels={ALL} chev={[0, 0, 0]} />
      <Walker p={p} start={l(0, 'carry')} dur={44} />
      <Br P={PA} Q={PB} n={NAB} o={O3} color={C.muted} start={0} label="24" />
      <Br P={PA} Q={p.D} n={NAB} o={O2} color={VIO} start={0} label="15" />
      <Br P={p.E} Q={PC} n={NAC} o={84} lo={100} lt={0.3} color={AMB} start={l(1, 'three eighths')} end={L2} label={<Tex tex={fr(3, 8, 'CA')} size={52} color={AMB} />} labelAt={l(1, 'eighths')} />
      <Br P={PB} Q={p.F} n={NBC} o={22} color={BLU} start={l(1, 'five eighths', 0, 0)} end={L2} />
      <Br P={PA} Q={p.G} n={NAB} o={O1} color={AMB} start={l(2, 'a g')} label="9" labelAt={l(2, 'nine')} />
      <Br P={p.G} Q={p.D} n={NAB} o={O1} color={OK} start={six} label="6" thick={9} />
      <Row y={115} parts={[[fr(15, 24), l(0, 'twenty-four')], [T`=`, l(0, 'five')], [fr(5, 8), l(0, 'five')]]} />
      <Win from={0} to={L2}>
        <Row y={270} parts={[[T`CE =`, l(1, 'c e')], [fr(3, 8, 'CA'), l(1, 'three eighths')]]} />
        <Row y={425} parts={[[T`BF =`, l(1, 'b f')], [fr(5, 8, 'BC'), l(1, 'five eighths')]]} />
        <Row y={580} parts={[[T`BG =`, l(1, 'b g')], [fr(5, 8, 'BA'), l(1, 'five eighths', 0, 1)]]} />
      </Win>
      <Win from={L2} to={INF}>
        <Row y={275} parts={[[fr(5, 8), l(2, 'five')], [T`\times 24 =`, l(2, 'twenty-four')], [T`15`, l(2, 'fifteen')]]} />
        <Row y={440} parts={[[T`24 - 15 =`, l(2, 'twenty-four', 0, 1)], [T`9`, l(2, 'nine')]]} />
      </Win>
      <Row y={540} parts={[[T`DG =`, l(3, 'so')], [T`15 - 9`, l(3, 'd g')]]} />
      <Row y={650} parts={[[T`DG = 6`, six]]} size={72} color={OK} />
      <Confetti x={1700} y={760} start={end} seed={6} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const p = chain(TO);
  const L2 = at(scene, 1), L3 = at(scene, 2);
  // small diagram: a triangle with one parallel cut and matching ticks
  const T0: V2 = [560, 190], T1: V2 = [300, 790], T2: V2 = [1040, 790];
  const k = 0.55;
  const U = lerp(T0, T1, k), W = lerp(T0, T2, k);
  const tick = (P: V2, Q: V2, n: number, s: number) => {
    const m = lerp(P, Q, 0.5);
    const d = unit(P, Q);
    return (
      <g key={s} transform={`translate(${m[0]} ${m[1]}) rotate(${(Math.atan2(d[1], d[0]) * 180) / Math.PI})`} opacity={ease(f, s, 10)}>
        {Array.from({ length: n }, (_, i) => <line key={i} x1={(i - (n - 1) / 2) * 16} y1={-18} x2={(i - (n - 1) / 2) * 16} y2={18} stroke={RED} strokeWidth={7} strokeLinecap="round" />)}
      </g>
    );
  };
  const c0 = wf(scene, 0, 'a line');
  return (
    <>
      <Win from={0} to={L2}>
        <Svg>
          <polygon points={poly(T0, T1, T2)} fill="none" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
          <line x1={U[0]} y1={U[1]} x2={W[0]} y2={W[1]} stroke={GRN} strokeWidth={8} strokeLinecap="round" opacity={ease(f, c0, 12)} />
          {[[T0, U], [T0, W]].map(([P, Q], i) => <line key={'u' + i} x1={P[0]} y1={P[1]} x2={Q[0]} y2={Q[1]} stroke={OK} strokeWidth={8} strokeLinecap="round" opacity={ease(f, wf(scene, 0, 'keeps'), 10)} />)}
          {[[U, T1], [W, T2]].map(([P, Q], i) => <line key={'l' + i} x1={P[0]} y1={P[1]} x2={Q[0]} y2={Q[1]} stroke={AMB} strokeWidth={8} strokeLinecap="round" opacity={ease(f, wf(scene, 0, 'keeps') + 10, 10)} />)}
        </Svg>
        <Say x={COL} y={560} w={640} size={52} start={wf(scene, 0, 'keeps') + 10} color={C.muted}>same split on both sides</Say>
        <Say y={230} start={wf(scene, 0, 'the big')} size={60} color={GRN} weight={900}>The big idea</Say>
        <Say y={340} start={c0} size={56}>A line parallel to a side keeps the same fraction on the other two sides.</Say>
      </Win>
      <Win from={L2} to={INF}>
        <Fig p={p} labels={ALL} chev={[0, 0, 0]} />
        <Br P={PB} Q={p.G} n={NAB} o={O1} color={VIO} start={wf(scene, 1, 'b g')} label="BG" lo={50} />
        <Br P={PA} Q={p.D} n={NAB} o={O3} color={VIO} start={wf(scene, 1, 'b g')} label="AD" lo={50} />
        <Say y={230} start={wf(scene, 1, 'so')} size={60} color={GRN} weight={900}>Carry one fraction around the path</Say>
        <Say y={460} start={wf(scene, 1, 'b g')} size={72} color={VIO} weight={900}><I>BG</I> = <I>AD</I></Say>
      </Win>
      <SignOff start={at(scene, 2, 0.1)} text="Enjoy the walk!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-de': SolDE,
  'sol1-ef': SolEF,
  'sol1-fg': SolFG,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the off-scale figure, the zigzag path and a red "?" gap. No answer, no choices.
export const Thumb: React.FC = () => {
  const p = chain(OFF);
  const n = NAB;
  const br = (P: V2, Q: V2, o: number, col: string) => {
    const a: V2 = [P[0] + n[0] * o, P[1] + n[1] * o];
    const b: V2 = [Q[0] + n[0] * o, Q[1] + n[1] * o];
    return (
      <g stroke={col} strokeWidth={14} strokeLinecap="round">
        <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} />
        <line x1={a[0] - n[0] * 22} y1={a[1] - n[1] * 22} x2={a[0] + n[0] * 22} y2={a[1] + n[1] * 22} />
        <line x1={b[0] - n[0] * 22} y1={b[1] - n[1] * 22} x2={b[0] + n[0] * 22} y2={b[1] + n[1] * 22} />
      </g>
    );
  };
  const mid = (P: V2, Q: V2, o: number): V2 => [(P[0] + Q[0]) / 2 + n[0] * o, (P[1] + Q[1]) / 2 + n[1] * o];
  const o1 = 110;
  const mq = mid(p.G, p.D, 250);
  const halo = { stroke: '#f6f7fb', strokeWidth: 26, paintOrder: 'stroke' as const, strokeLinejoin: 'round' as const };
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Where Does', <span key="g" style={{ color: RED }}>G Land?</span>]}>
      <svg width={700} height={600} viewBox="-10 90 1230 800" style={{ overflow: 'visible' }}>
        <polygon points={poly(PA, PB, PC)} fill="#fff" stroke={INK} strokeWidth={12} strokeLinejoin="round" />
        <polyline points={poly(p.D, p.E, p.F, p.G)} fill="none" stroke={GRN} strokeWidth={22} strokeLinecap="round" strokeLinejoin="round" />
        {[p.D, p.E, p.F, p.G].map((P, i) => <circle key={i} cx={P[0]} cy={P[1]} r={20} fill={GRN} stroke="#fff" strokeWidth={6} />)}
        {br(p.G, p.D, o1, RED)}
        <text x={mq[0]} y={mq[1]} fontSize={230} fontWeight={900} fill={RED} textAnchor="middle" dominantBaseline="central" {...halo}>?</text>
        <text x={p.G[0] + 70} y={p.G[1] - 10} fontSize={130} fontWeight={900} fontStyle="italic" fill={VIO} textAnchor="middle" dominantBaseline="central">G</text>
      </svg>
    </ThumbFrame>
  );
};

void Strike;
export type { Scene };
void clamp;
