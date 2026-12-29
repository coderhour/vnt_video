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

export const SLUG = '2026-12-24-leaning-shape-defb';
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
const INK = C.ink;
const COL = 1130; // right column x

type V2 = [number, number];
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));

/** Scene-relative frame of a spoken phrase in line i (word timing, words.json). Throws when the phrase isn't there. */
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

// ---------- geometry (A, B, C never move; D, E, F slide with the cut fraction t) ----------
const PA: V2 = [440, 150];
const PB: V2 = [140, 760];
const PC: V2 = [1040, 760];
const lerp = (P: V2, Q: V2, s: number): V2 => [P[0] + (Q[0] - P[0]) * s, P[1] + (Q[1] - P[1]) * s];
const mix = (a: number, b: number, k: number) => a + (b - a) * k;
const unit = (P: V2, Q: V2): V2 => {
  const d = Math.hypot(Q[0] - P[0], Q[1] - P[1]);
  return [(Q[0] - P[0]) / d, (Q[1] - P[1]) / d];
};
type Cut = { D: V2; E: V2; F: V2 };
/** DE || BC and EF || AB, so D, E, F sit at the same fraction t of AB, AC, BC. */
const cut = (t: number): Cut => ({ D: lerp(PA, PB, t), E: lerp(PA, PC, t), F: lerp(PB, PC, t) });
const OFF = 0.29; // before the pause: drawn off scale on purpose
const TO = 2 / 5;
const V_OFF = 1 / 3;
const V_TO = 1 / 4;
const NAB: V2 = [-unit(PA, PB)[1], unit(PA, PB)[0]]; // outward normal of AB
const NAC: V2 = [unit(PA, PC)[1], -unit(PA, PC)[0]]; // outward normal of AC
const lat = (i: number, j: number): V2 => [PA[0] + (i * (PB[0] - PA[0]) + j * (PC[0] - PA[0])) / 5, PA[1] + (i * (PB[1] - PA[1]) + j * (PC[1] - PA[1])) / 5];
const cen = (...P: V2[]): V2 => [P.reduce((s, p) => s + p[0], 0) / P.length, P.reduce((s, p) => s + p[1], 0) / P.length];

// ---------- svg layer ----------
const Svg: React.FC<{ children: React.ReactNode; op?: number }> = ({ children, op = 1 }) => (
  <svg style={{ position: 'absolute', left: 0, top: 0, opacity: op }} width={1920} height={1080} viewBox="0 0 1920 1080">
    {children}
  </svg>
);
const bump = (f: number, s: number, dur = 26) => (f < s ? 0 : Math.sin(Math.PI * Math.min(1, (f - s) / dur)));
const poly = (...P: V2[]) => P.map((q) => q.join(',')).join(' ');
const I: React.FC<{ children: React.ReactNode }> = ({ children }) => <span style={{ fontStyle: 'italic', fontWeight: 900 }}>{children}</span>;
const fr = (a: number, b: number, tail = '') => T`\dfrac{${a}}{${b}}${tail}`;

type Nm = 'A' | 'B' | 'C' | 'D' | 'E' | 'F';
const LOFF: Record<Nm, V2> = { A: [72, 6], B: [-52, 22], C: [52, 22], D: [-52, 0], E: [52, -4], F: [0, 58] };
const ALL: Record<Nm, number> = { A: 0, B: 0, C: 0, D: 0, E: 0, F: 0 };
const NONE: Partial<Record<Nm, number>> = {};
const ID = (p: V2): V2 => p;

const Chev: React.FC<{ P: V2; Q: V2; n: number; start: number; pulse?: number }> = ({ P, Q, n, start, pulse = INF }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const m = lerp(P, Q, 0.5);
  const d = unit(P, Q);
  const k = 1 + 0.5 * bump(f, pulse, 28);
  return (
    <g transform={`translate(${m[0]} ${m[1]}) rotate(${(Math.atan2(d[1], d[0]) * 180) / Math.PI}) scale(${k * pop(f, start)})`} opacity={ease(f, start, 6)}>
      {Array.from({ length: n }, (_, i) => (
        <path key={i} d="M -8 -15 L 8 0 L -8 15" fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" transform={`translate(${(i - (n - 1) / 2) * 20} 0)`} />
      ))}
    </g>
  );
};

type FigProps = {
  t: number;
  X?: (p: V2) => V2; // screen mapping (the pause card shrinks the figure; labels keep their size)
  de?: number; // frame DE starts drawing (-INF: already there)
  ef?: number;
  lab?: Partial<Record<Nm, number>>;
  ch?: [number, number]; // frames the arrowheads (DE and BC, EF and AB) appear
  glow?: [number, number]; // frames DE+BC / EF+AB flash
  dots?: boolean;
  dIn?: boolean; // D's letter inside the figure (a bracket runs along the outside of AB)
};
const Fig: React.FC<FigProps> = ({ t, X = ID, de = -INF, ef = -INF, lab = NONE, ch = [INF, INF], glow = [INF, INF], dots = true, dIn = false }) => {
  const f = useCurrentFrame();
  const { D, E, F } = cut(t);
  const [a, b, c, d, e, g] = [PA, PB, PC, D, E, F].map(X);
  const p1 = Math.max(0, Math.min(1, (f - de) / 24));
  const p2 = Math.max(0, Math.min(1, (f - ef) / 24));
  const gl = glow.map((s) => bump(f, s));
  const dEnd = lerp(d, e, p1);
  const eEnd = lerp(e, g, p2);
  const pts: Record<Nm, V2> = { A: a, B: b, C: c, D: d, E: e, F: g };
  return (
    <>
      <Svg>
        <polygon points={poly(a, b, c)} fill="none" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        {gl[0] > 0 && (
          <>
            <line x1={d[0]} y1={d[1]} x2={e[0]} y2={e[1]} stroke={AMB} strokeWidth={8 + 22 * gl[0]} strokeOpacity={0.45 * gl[0]} strokeLinecap="round" />
            <line x1={b[0]} y1={b[1]} x2={c[0]} y2={c[1]} stroke={AMB} strokeWidth={8 + 22 * gl[0]} strokeOpacity={0.45 * gl[0]} strokeLinecap="round" />
          </>
        )}
        {gl[1] > 0 && (
          <>
            <line x1={e[0]} y1={e[1]} x2={g[0]} y2={g[1]} stroke={AMB} strokeWidth={8 + 22 * gl[1]} strokeOpacity={0.45 * gl[1]} strokeLinecap="round" />
            <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={AMB} strokeWidth={8 + 22 * gl[1]} strokeOpacity={0.45 * gl[1]} strokeLinecap="round" />
          </>
        )}
        {p1 > 0 && <line x1={d[0]} y1={d[1]} x2={dEnd[0]} y2={dEnd[1]} stroke={GRN} strokeWidth={8} strokeLinecap="round" />}
        {p2 > 0 && <line x1={e[0]} y1={e[1]} x2={eEnd[0]} y2={eEnd[1]} stroke={GRN} strokeWidth={8} strokeLinecap="round" />}
        {dots && (p1 > 0 || f >= (lab.D ?? INF)) && <circle cx={d[0]} cy={d[1]} r={11} fill={GRN} stroke="#fff" strokeWidth={3} />}
        {dots && (p1 >= 1 || f >= (lab.E ?? INF)) && <circle cx={e[0]} cy={e[1]} r={11} fill={GRN} stroke="#fff" strokeWidth={3} />}
        {dots && (p2 >= 1 || f >= (lab.F ?? INF)) && <circle cx={g[0]} cy={g[1]} r={11} fill={GRN} stroke="#fff" strokeWidth={3} />}
        <Chev P={d} Q={e} n={1} start={ch[0]} pulse={glow[0]} />
        <Chev P={g} Q={c} n={1} start={ch[0]} pulse={glow[0]} />
        <Chev P={e} Q={g} n={2} start={ch[1]} pulse={glow[1]} />
        <Chev P={d} Q={b} n={2} start={ch[1]} pulse={glow[1]} />
      </Svg>
      {(Object.keys(lab) as Nm[]).map((n) => {
        const s = lab[n];
        if (s === undefined || f < s) return null;
        const o = n === 'D' && dIn ? ([46, 42] as V2) : LOFF[n];
        return (
          <div key={n} style={{ position: 'absolute', left: pts[n][0] + o[0], top: pts[n][1] + o[1], transform: 'translate(-50%, -50%)', fontSize: 56, fontWeight: 900, fontStyle: 'italic', color: VIO, opacity: ease(f, s, 8), lineHeight: 1 }}>
            {n}
          </div>
        );
      })}
    </>
  );
};

const Shade: React.FC<{ pts: V2[]; color: string; start: number; end?: number; border?: string; bw?: number }> = ({ pts, color, start, end = INF, border, bw = 5 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <Svg op={ease(f, start, 12) * (1 - ease(f, end - 8, 8))}>
      <polygon points={poly(...pts)} fill={color} stroke={border ?? 'none'} strokeWidth={bw} strokeLinejoin="round" />
    </Svg>
  );
};
const GREENF = 'rgba(12,194,129,0.25)';
const VIOF = 'rgba(123,97,255,0.18)';
const AMBF = 'rgba(245,159,10,0.22)';
const VIOP = 'rgba(123,97,255,0.30)';

/** An angle mark at P between the rays towards a and b (n = 1 or 2 arcs). */
const Arc: React.FC<{ P: V2; a: V2; b: V2; n: 1 | 2; color: string; start: number; end?: number; r?: number }> = ({ P, a, b, n, color, start, end = INF, r = 44 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const u = unit(P, a);
  const v = unit(P, b);
  const sw = u[0] * v[1] - u[1] * v[0] > 0 ? 1 : 0;
  return (
    <Svg op={ease(f, start, 8) * (1 - ease(f, end - 8, 8))}>
      {Array.from({ length: n }, (_, i) => {
        const q = r + i * 16;
        return <path key={i} d={`M ${P[0] + u[0] * q} ${P[1] + u[1] * q} A ${q} ${q} 0 0 ${sw} ${P[0] + v[0] * q} ${P[1] + v[1] * q}`} fill="none" stroke={color} strokeWidth={7} strokeLinecap="round" />;
      })}
    </Svg>
  );
};

/** A bracket beside a segment, `o` px outside it (normal n), with a label `lo` px further out. */
const Br: React.FC<{ P: V2; Q: V2; n: V2; o: number; lo?: number; lt?: number; color: string; start: number; end?: number; label?: React.ReactNode; labelAt?: number; thick?: number }> = ({
  P, Q, n, o, lo = 42, lt = 0.5, color, start, end = INF, label, labelAt, thick = 7,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const op = ease(f, start, 10) * (1 - ease(f, end - 8, 8));
  const a: V2 = [P[0] + n[0] * o, P[1] + n[1] * o];
  const b: V2 = [Q[0] + n[0] * o, Q[1] + n[1] * o];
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
        <div style={{ position: 'absolute', left: m[0], top: m[1], transform: `translate(-50%, -50%) scale(${Math.min(1.1, pop(f, la))})`, whiteSpace: 'nowrap', fontSize: 56, fontWeight: 900, color, opacity: op * ease(f, la, 6), lineHeight: 1 }}>
          {label}
        </div>
      )}
    </>
  );
};
const TexL = (tex: string, color: string) => <Tex tex={tex} size={56} color={color} />;

// ---------- text blocks ----------
type Part = [string, number];
/** KaTeX parts on one baseline, each fading in at its own frame (a total shows only when said). */
const Row: React.FC<{ x?: number; y: number; parts: Part[]; size?: number; color?: string; lastColor?: string; end?: number }> = ({ x = COL, y, parts, size = 56, color = C.ink, lastColor, end = INF }) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)` }}>
          <Tex tex={/^(\+|-|=|\\times|\\div)/.test(t) ? '{}' + t : t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} />
        </span>
      ))}
    </div>
  );
};
const Say: React.FC<{ x?: number; y: number; start: number; end?: number; size?: number; color?: string; w?: number; center?: boolean; weight?: number; children: React.ReactNode }> = ({
  x = COL, y, start, end = INF, size = 52, color = C.ink, w = 730, center = false, weight = 800, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, textAlign: center ? 'center' : 'left', lineHeight: 1.2, fontSize: Math.max(48, size), fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)), transform: `translateY(${(1 - ease(f, start, 12)) * 14}px)` }}>
      {children}
    </div>
  );
};
const Chip: React.FC<{ x?: number; y: number; start: number; end?: number; color: string; size?: number; soft?: boolean; children: React.ReactNode }> = ({ x = COL, y, start, end = INF, color, size = 52, soft = false, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `scale(${Math.min(1.08, pop(f, start))})`, transformOrigin: '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'inline-flex', alignItems: 'center',
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : '4px solid transparent', borderRadius: 999, padding: '6px 28px', fontSize: Math.max(48, size), fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: ease(f, from, 10) * (1 - ease(f, to - 8, 8)) }}>{children}</div>;
};
const Dot: React.FC<{ P: V2; value: string; start: number; color: string; size?: number; end?: number }> = ({ P, value, start, color, size = 120, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: P[0] - size / 2, top: P[1] - size / 2, width: size, height: size, borderRadius: '50%', background: color, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.5, fontWeight: 900, transform: `scale(${Math.min(1.1, pop(f, start))})`, opacity: 1 - ease(f, end - 7, 7), boxShadow: '0 6px 18px rgba(30,40,80,0.18)' }}>{value}</div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- question card + five choices ----------
const mk = (on: number | undefined, children: React.ReactNode) => (on === undefined ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w?: number; m?: number[]; start?: number }> = ({ x = COL + 20, y = 112, w = 730, m = [], start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 28px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 700, lineHeight: 1.28, ...fadeUp(f, start, 8) }}>
      In triangle <I>ABC</I>, point <I>D</I> is on <I>AB</I> with {mk(m[0], <><I>AD</I> : <I>DB</I> = 2 : 3</>)}. Point <I>E</I> is on <I>AC</I> with {mk(m[1], <><I>DE</I> parallel to <I>BC</I></>)}, and point <I>F</I> is on <I>BC</I> with {mk(m[2], <><I>EF</I> parallel to <I>AB</I></>)}. {mk(m[3], <>The area of triangle <I>ABC</I> is 75</>)}. {mk(m[4], <>What is the area of the shaded shape <I>DEFB</I>?</>)}
    </div>
  );
};
const CHOICES = ['12', '27', '30', '36', '45'];
const ChoiceRow: React.FC<{ x?: number; y: number; pulses?: number[]; greenAt?: number; start?: number }> = ({ x = COL + 20, y, pulses = [], greenAt = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 14, whiteSpace: 'nowrap', ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const pl = pulses[i] === undefined ? 0 : bump(f, pulses[i]);
        const green = i === 3 && f >= greenAt;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : pl > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 22px', fontSize: 52, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * pl) * (green ? Math.min(1.12, pop(f, greenAt)) : 1)})` }}>
            {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};
const NotScale: React.FC<{ x?: number; y?: number; start?: number; end?: number }> = ({ x = 700, y = 150, start = 0, end = INF }) => (
  <Chip x={x} y={y} start={start} end={end} color={VIO} soft>not to scale</Chip>
);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const p = cut(OFF);
  const q = wf(scene, 0, 'area');
  const gp = bump(f, q, 40);
  const c = cen(p.D, p.E, p.F, PB);
  return (
    <>
      <Fig t={OFF} lab={ALL} />
      <Shade pts={[p.D, p.E, p.F, PB]} color={GREENF} start={wf(scene, 0, 'shape')} />
      {f >= q && <div style={{ position: 'absolute', left: c[0], top: c[1], transform: `translate(-50%, -50%) scale(${1 + 0.25 * gp})`, fontSize: 120, fontWeight: 900, color: VIO, opacity: ease(f, q, 8) }}>?</div>}
      <NotScale />
      <Say y={330} start={wf(scene, 0, 'two')} size={72} center color={GRN} weight={900}>Two straight cuts</Say>
      <Say y={470} start={wf(scene, 0, 'what\'s')} size={72} center color={VIO} weight={900}>What&apos;s the area of the shaded shape?</Say>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const p = cut(OFF);
  const [a, b, c] = sq(scene, 1, 'a b c');
  const two = wf(scene, 1, 'two to three');
  const dE = wf(scene, 2, 'parallel');
  const eF = wf(scene, 3, 'parallel');
  const area = wf(scene, 4, 'seventy five');
  const sh = wf(scene, 4, 'shaded');
  const pulses = sq(scene, 5, 'twelve twenty thirty thirty forty');
  const c0 = cen(p.D, p.E, p.F, PB);
  return (
    <>
      <Fig t={OFF} de={dE} ef={eF} ch={[dE, eF]} lab={{ A: a, B: b, C: c, D: wf(scene, 1, 'point d'), E: wf(scene, 2, 'point e'), F: wf(scene, 3, 'point f') }} />
      <Shade pts={[p.D, p.E, p.F, PB]} color={GREENF} start={sh} />
      {f >= wf(scene, 4, 'shape') && <div style={{ position: 'absolute', left: c0[0], top: c0[1], transform: 'translate(-50%, -50%)', fontSize: 120, fontWeight: 900, color: VIO, opacity: ease(f, wf(scene, 4, 'shape'), 8) }}>?</div>}
      <NotScale />
      <Chip x={780} y={262} start={two} color={GRN}>2 : 3</Chip>
      <Chip x={800} y={420} start={area} color={VIO}>area 75</Chip>
      <QCard m={[two, dE, eF, area, sh]} />
      <ChoiceRow y={690} start={0} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const p = cut(OFF);
  const g1 = wf(scene, 1, 'each');
  const g2 = wf(scene, 1, 'side');
  return (
    <>
      <Fig t={OFF} lab={ALL} ch={[0, 0]} glow={[g1 + 24, g2 + 12]} dIn />
      <Shade pts={[p.D, p.E, p.F, PB]} color={GREENF} start={0} />
      <NotScale />
      <Br P={PA} Q={p.D} n={NAB} o={40} lo={90} color={VIO} start={wf(scene, 0, 'two')} label={<span style={{ fontSize: 48 }}>2 parts</span>} />
      <Br P={p.D} Q={PB} n={NAB} o={40} lo={90} color={AMB} start={wf(scene, 0, 'three')} label={<span style={{ fontSize: 48 }}>3 parts</span>} />
      <QCard />
      <ChoiceRow y={690} />
    </>
  );
};

/** The countdown ring at 0.75 size (heading 48 px), hanging from its top centre (x, T), so it clears the captions. */
const SmallCountdown: React.FC<{ scene: Scene; x: number; T: number }> = ({ scene, x, T }) => (
  <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transform: 'scale(0.75)', transformOrigin: `${x}px ${T}px` }}>
    <Countdown scene={scene} seconds={5} x={x} y={T + 260} tick={TICK} />
  </div>
);
const Pause: SceneComponent = ({ scene }) => {
  const k = 0.58;
  const X = (P: V2): V2 => [110 + (P[0] - 140) * k, 384 + (P[1] - 150) * k];
  const p = cut(OFF);
  return (
    <>
      <QCard x={40} y={124} w={1840} />
      <ChoiceRow x={760} y={375} />
      <NotScale x={760} y={500} />
      <Fig t={OFF} X={X} lab={ALL} ch={[0, 0]} />
      <Shade pts={[p.D, p.E, p.F, PB].map(X)} color={GREENF} start={0} />
      <SmallCountdown scene={scene} x={1650} T={430} />
    </>
  );
};

// ---------- solution 1: two small copies ----------
const tw = (f: number, start: number, from: number, to: number, dur = 40) => mix(from, to, ease(f, start, dur));
/** The mini pair: a faint ABC and the small copy ADE beside it, with matching angle marks. */
const MS = 0.4;
const mp = (P: V2, k: number, apex: V2): V2 => [apex[0] + (P[0] - PA[0]) * k, apex[1] + (P[1] - PA[1]) * k];
const MiniPair: React.FC<{ s0: number; s1: number; s2: number; end: number }> = ({ s0, s1, s2, end }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  const a1: V2 = [1300, 140];
  const k1 = MS;
  const k2 = MS * TO;
  const [A1, B1, C1] = [PA, PB, PC].map((P) => mp(P, k1, a1));
  const A2 = mp(PA, k2, [1720, B1[1] - (PB[1] - PA[1]) * k2]);
  const [B2, C2] = [PB, PC].map((P) => mp(P, k2, A2));
  return (
    <>
      <Svg op={ease(f, s0, 10)}>
        <polygon points={poly(A1, B1, C1)} fill="none" stroke={C.muted} strokeWidth={5} strokeDasharray="14 10" strokeLinejoin="round" />
      </Svg>
      <Svg op={ease(f, s1, 10)}>
        <polygon points={poly(A2, B2, C2)} fill={VIOF} stroke={VIO} strokeWidth={6} strokeLinejoin="round" />
      </Svg>
      <Arc P={B1} a={A1} b={C1} n={1} color={VIO} start={s2} r={34} />
      <Arc P={B2} a={A2} b={C2} n={1} color={VIO} start={s2} r={34} />
      <Arc P={C1} a={A1} b={B1} n={2} color={BLU} start={s2} r={34} />
      <Arc P={C2} a={A2} b={B2} n={2} color={BLU} start={s2} r={34} />
      <Say x={1210} y={398} w={300} center start={s0} size={48} color={C.muted}>ABC</Say>
      <Say x={1594} y={398} w={300} center start={s1} size={48} color={VIO}>ADE</Say>
    </>
  );
};

/** Thin guide lines from A and from the cut across to a vertical bracket at x. */
const Guides: React.FC<{ y0: number; y1: number; xa: number; xb: number; x: number; start: number }> = ({ y0, y1, xa, xb, x, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <Svg op={ease(f, start, 10)}>
      <line x1={xa} y1={y0} x2={x} y2={y0} stroke={C.muted} strokeWidth={3} strokeDasharray="10 8" />
      <line x1={xb} y1={y1} x2={x} y2={y1} stroke={C.muted} strokeWidth={3} strokeDasharray="10 8" />
    </Svg>
  );
};
const Sol1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, ph: string, sk = 0, nth = 0) => wf(scene, i, ph, sk, 0, nth);
  const t = tw(f, at(scene, 0, 0.1), OFF, TO);
  const p = cut(t);
  const un = l(0, 'unshaded');
  const small = l(1, 'small copy');
  const par = l(1, 'parallel');
  const wide = l(2, 'two fifths');
  const tall = l(2, 'tall');
  const twelve = l(4, 'twelve');
  return (
    <>
      <Shade pts={[PA, p.D, p.E]} color={VIOF} start={un} />
      <Shade pts={[p.E, p.F, PC]} color={AMBF} start={un} />
      <Shade pts={[p.D, p.E, p.F, PB]} color={GREENF} start={0} />
      <Fig t={t} lab={ALL} ch={[par, INF]} />
      <Chip x={700} y={150} start={un} end={small} color={VIO} soft>to scale</Chip>
      <Arc P={p.D} a={PA} b={p.E} n={1} color={VIO} start={small + 20} />
      <Arc P={PB} a={PA} b={PC} n={1} color={VIO} start={small + 20} />
      <Arc P={p.E} a={PA} b={p.D} n={2} color={BLU} start={small + 20} />
      <Arc P={PC} a={PA} b={PB} n={2} color={BLU} start={small + 20} />
      <MiniPair s0={small} s1={small + 16} s2={small + 20} end={at(scene, 3)} />
      <Br P={p.D} Q={p.E} n={[0, 1]} o={34} lo={102} lt={0.4} color={AMB} start={wide} label={TexL(fr(2, 5, '\\text{ wide}'), AMB)} labelAt={l(2, 'wide')} />
      <Guides y0={PA[1]} y1={p.D[1]} xa={PA[0] + 105} xb={p.E[0] + 85} x={790} start={tall} />
      <Br P={[790, PA[1]]} Q={[790, p.D[1]]} n={[1, 0]} o={0} lo={140} color={BLU} start={tall} label={TexL(fr(2, 5, '\\text{ tall}'), BLU)} labelAt={l(2, 'tall', 0, 0)} />
      <Row y={150} parts={[[fr(2, 5), l(3, 'two fifths')], [T`\times`, l(3, 'times')], [fr(2, 5), l(3, 'two fifths', 0, 1)], [T`=`, l(3, 'four')], [fr(4, 25), l(3, 'four')]]} />
      <Row y={330} parts={[[fr(1, 25), l(4, 'one')], [T`\times 75`, l(4, 'seventy')], [T`= 3`, l(4, 'three')]]} />
      <Row y={530} parts={[[T`4 \times 3`, l(4, 'four')], [T`= 12`, twelve]]} />
      <Dot P={cen(PA, p.D, p.E)} value="12" start={twelve} color={VIO} size={110} />
    </>
  );
};

const Sol1b: SceneComponent = ({ scene }) => {
  const p = cut(TO);
  const l = (i: number, ph: string, sk = 0, nth = 0) => wf(scene, i, ph, sk, 0, nth);
  const end = lineEnd(scene, 4);
  const thirtySix = l(4, 'thirty six');
  const t27 = l(2, 'twenty seven');
  return (
    <>
      <Shade pts={[PA, p.D, p.E]} color={VIOF} start={-1} />
      <Shade pts={[p.E, p.F, PC]} color={AMBF} start={-1} />
      <Shade pts={[p.D, p.E, p.F, PB]} color={GREENF} start={-1} />
      <Fig t={TO} lab={ALL} ch={[INF, l(0, 'parallel')]} />
      <Dot P={cen(PA, p.D, p.E)} value="12" start={-1} color={VIO} size={110} />
      <Arc P={p.F} a={p.E} b={PC} n={1} color={VIO} start={l(0, 'small')} end={l(1, 'how')} />
      <Arc P={PB} a={PA} b={PC} n={1} color={VIO} start={l(0, 'small')} end={l(1, 'how')} />
      <Arc P={p.E} a={p.F} b={PC} n={2} color={BLU} start={l(0, 'small')} end={l(1, 'how')} />
      <Arc P={PA} a={PB} b={PC} n={2} color={BLU} start={l(0, 'small')} end={l(1, 'how')} />
      <Br P={PA} Q={p.E} n={NAC} o={0} lo={80} thick={11} color={VIO} start={l(1, 'two fifths')} label={TexL(fr(2, 5), VIO)} />
      <Br P={p.E} Q={PC} n={NAC} o={0} lo={80} thick={11} color={AMB} start={l(1, 'other')} label={TexL(fr(3, 5), AMB)} labelAt={l(1, 'three fifths')} />
      <Row y={170} parts={[[fr(3, 5), l(2, 'three fifths')], [T`\times`, l(2, 'times')], [fr(3, 5), l(2, 'three fifths', 0, 1)], [T`=`, l(2, 'nine')], [fr(9, 25), l(2, 'nine')]]} />
      <Row y={350} parts={[[T`9 \times 3`, l(2, 'nine', 0, 1)], [T`= 27`, t27]]} />
      <Dot P={cen(p.E, p.F, PC)} value="27" start={t27} color={AMB} size={120} />
      <Row y={460} parts={[[T`12`, l(3, 'twelve')], [T`+ 27`, l(3, 'twenty')], [T`= 39`, l(3, 'thirty')]]} />
      <Row y={570} parts={[[T`75`, l(3, 'seventy')], [T`- 39`, l(3, 'minus')], [T`=`, l(3, 'is', 0, 1)], [T`36`, thirtySix]]} lastColor={OK} />
      <Dot P={cen(p.D, p.E, p.F, PB)} value="36" start={thirtySix} color={OK} size={150} />
      <ChoiceRow y={720} start={at(scene, 4)} greenAt={thirtySix} />
      <Confetti x={1700} y={640} start={end} seed={36} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: tiles ----------
const BANDS = [0, 1, 2, 3, 4];
const band = (k: number): V2[] => [lat(k, 0), lat(0, k), lat(0, k + 1), lat(k + 1, 0)];
// shape rows (clipped at j <= 2): k=2 -> (2,0),(0,2),(1,2),(3,0); k=3 -> (3,0),(1,2),(2,2),(4,0); k=4 -> (4,0),(2,2),(3,2),(5,0)
const shapeBand = (k: number): V2[] => (k === 2 ? [lat(2, 0), lat(0, 2), lat(1, 2), lat(3, 0)] : k === 3 ? [lat(3, 0), lat(1, 2), lat(2, 2), lat(4, 0)] : [lat(4, 0), lat(2, 2), lat(3, 2), lat(5, 0)]);
const Grid: React.FC<{ marks: number[]; groups: [number, number, number]; }> = ({ marks, groups }) => {
  const f = useCurrentFrame();
  const lines: { P: V2; Q: V2; g: number; s: number }[] = [];
  for (let k = 1; k <= 4; k++) {
    lines.push({ P: lat(k, 0), Q: lat(0, k), g: 0, s: groups[0] + k * 4 });
    lines.push({ P: lat(k, 0), Q: lat(k, 5 - k), g: 1, s: groups[1] + k * 4 });
    lines.push({ P: lat(0, k), Q: lat(5 - k, k), g: 2, s: groups[2] + k * 4 });
  }
  const sides: V2[] = [];
  for (let k = 1; k <= 4; k++) sides.push(lat(k, 0), lat(0, k), lat(5 - k, k));
  return (
    <Svg>
      {lines.map((ln, i) => {
        const p = Math.max(0, Math.min(1, (f - ln.s) / 14));
        if (p <= 0) return null;
        const e = lerp(ln.P, ln.Q, p);
        return <line key={i} x1={ln.P[0]} y1={ln.P[1]} x2={e[0]} y2={e[1]} stroke={VIO} strokeWidth={4} strokeLinecap="round" opacity={0.8} />;
      })}
      {sides.map((P, i) => (f >= marks[i] ? <circle key={i} cx={P[0]} cy={P[1]} r={11} fill={VIO} stroke="#fff" strokeWidth={3} transform={`translate(0 0)`} opacity={ease(f, marks[i], 6)} /> : null))}
    </Svg>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const p = cut(TO);
  const l = (i: number, ph: string, sk = 0, nth = 0) => wf(scene, i, ph, sk, 0, nth);
  const L3 = at(scene, 3);
  const L5 = at(scene, 5);
  const every = l(0, 'every');
  const marks = Array.from({ length: 12 }, (_, i) => every + i * 5);
  const rowsAt = sq(scene, 2, 'one three five seven nine');
  const sum = l(2, 'twenty');
  const sh = l(5, 'shaded');
  const w4 = l(6, 'four');
  const rows3 = sq(scene, 6, 'three rows four');
  const tile: V2[] = [lat(0, 4), lat(1, 4), lat(0, 5)];
  const ring = (P: V2, s: number) => {
    const b = bump(f, s, 24);
    return b > 0 ? <circle cx={P[0]} cy={P[1]} r={18 + 26 * b} fill="none" stroke={AMB} strokeWidth={6} strokeOpacity={1 - 0.5 * b} /> : null;
  };
  const gl = l(4, 'cuts');
  const glb = bump(f, gl, 40);
  return (
    <>
      <Shade pts={[p.D, p.E, p.F, PB]} color={GREENF} start={-1} end={rowsAt[0]} />
      <Shade pts={[p.D, p.E, p.F, PB]} color={GREENF} start={L3} />
      <Fig t={TO} lab={ALL} dots={false} />
      <Grid marks={marks} groups={[l(1, 'join'), l(1, 'lines'), l(1, 'parallel')]} />
      {BANDS.map((k) => <Shade key={k} pts={band(k)} color={k % 2 ? AMBF : VIOF} start={rowsAt[k]} end={L3} />)}
      <Shade pts={tile} color="rgba(245,159,10,0.45)" start={l(3, 'three')} />
      {f >= l(3, 'three') && (() => { const c = cen(...tile); return <div style={{ position: 'absolute', left: c[0], top: c[1] + 14, transform: 'translate(-50%, -50%)', fontSize: 52, fontWeight: 900, color: INK, opacity: ease(f, l(3, 'three'), 8) }}>3</div>; })()}
      <Svg op={Math.min(1, glb * 2)}>
        <line x1={p.D[0]} y1={p.D[1]} x2={p.E[0]} y2={p.E[1]} stroke={AMB} strokeWidth={14} strokeLinecap="round" />
        <line x1={p.E[0]} y1={p.E[1]} x2={p.F[0]} y2={p.F[1]} stroke={AMB} strokeWidth={14} strokeLinecap="round" />
        {f >= l(4, 'points') && f < L5 + 30 && ring(p.D, l(4, 'd')) }
        {f >= l(4, 'points') && f < L5 + 30 && ring(p.E, l(4, 'e')) }
      </Svg>
      <Shade pts={[p.D, p.E, p.F, PB]} color="rgba(12,194,129,0.30)" start={sh} border={GRN} bw={9} />
      {[2, 3, 4].map((k, i) => (
        <Shade key={k} pts={shapeBand(k)} color={i % 2 ? 'rgba(12,194,129,0.30)' : 'rgba(123,97,255,0.28)'} start={rows3[0] + i * 14} end={INF} />
      ))}
      {[2, 3, 4].map((k, i) => {
        const c = cen(...shapeBand(k));
        return f >= w4 + i * 12 ? <div key={k} style={{ position: 'absolute', left: c[0], top: c[1], transform: 'translate(-50%, -50%)', fontSize: 56, fontWeight: 900, color: INK, opacity: ease(f, w4 + i * 12, 8) }}>4</div> : null;
      })}
      <Row y={120} parts={[[T`1`, rowsAt[0]], [T`+ 3`, rowsAt[1]], [T`+ 5`, rowsAt[2]], [T`+ 7`, rowsAt[3]], [T`+ 9`, rowsAt[4]], [T`= 25`, sum]]} />
      <Row y={220} parts={[[T`75`, l(3, 'seventy')], [T`\div 25`, l(3, 'so')], [T`= 3`, l(3, 'three')]]} />
      <Row y={320} parts={[[T`3`, rows3[0]], [T`\times 4`, rows3[2]], [T`= 12`, l(6, 'twelve')]]} />
      <Row y={420} size={64} parts={[[T`12`, l(7, 'twelve')], [T`\times 3`, l(7, 'three')], [T`= 36`, l(7, 'thirty')]]} lastColor={OK} />
      <Say y={566} start={l(8, 'when', 0, 1)} size={52} color={VIO} weight={900}>Tiles work best when the sides split into just a few equal parts.</Say>
    </>
  );
};

// ---------- traps ----------
const TrapCard: React.FC<{ y: number; h: number; start: number; end?: number; value: string; children?: React.ReactNode }> = ({ y, h, start, end = INF, value, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const o = ease(f, start, 8) * (1 - ease(f, end - 8, 8));
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: o }}>
      <div style={{ position: 'absolute', left: COL, top: y, width: 730, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 28, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }} />
      <div style={{ position: 'absolute', left: COL + 28, top: y + h / 2, transform: 'translateY(-50%)', fontSize: 64, fontWeight: 900, color: RED, lineHeight: 1.1 }}>{value}</div>
      {children}
    </div>
  );
};
const TrapNote: React.FC<{ x?: number; y: number; start: number; children: React.ReactNode }> = ({ x = COL + 150, y, start, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: x, top: y, fontSize: 48, fontWeight: 800, color: RED, whiteSpace: 'nowrap', opacity: ease(f, start, 8) }}>{children}</div>;
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const p = cut(TO);
  const l = (i: number, ph: string, sk = 0, nth = 0) => wf(scene, i, ph, sk, 0, nth);
  const S3 = at(scene, 3);
  const g1 = ease(f, S3 + 10, 30);
  const g2 = ease(f, S3 + 70, 30);
  // ghost copy: shrink wide (x about A), then shrink tall (y about A)
  const sx = mix(1, TO, g1);
  const sy = mix(1, TO, g2);
  const gp = [PA, PB, PC].map((P): V2 => [PA[0] + (P[0] - PA[0]) * sx, PA[1] + (P[1] - PA[1]) * sy]);
  return (
    <>
      <Shade pts={[PA, p.D, p.E]} color={VIOF} start={l(0, 'twelve')} end={S3} />
      <Shade pts={[p.E, p.F, PC]} color={AMBF} start={l(0, 'twenty')} end={S3} />
      <Shade pts={[p.D, p.E, p.F, PB]} color={GREENF} start={-1} />
      <Fig t={TO} lab={ALL} />
      <Dot P={cen(PA, p.D, p.E)} value="12" start={l(0, 'twelve')} end={S3} color={RED} size={110} />
      <Dot P={cen(p.E, p.F, PC)} value="27" start={l(0, 'twenty')} end={S3} color={RED} size={120} />
      {f >= S3 + 10 && (
        <Svg op={ease(f, S3 + 10, 8)}>
          <polygon points={poly(gp[0], gp[1], gp[2])} fill="none" stroke={VIO} strokeWidth={6} strokeDasharray="16 10" strokeLinejoin="round" />
        </Svg>
      )}
      {f >= S3 + 10 && (
        <Say x={760} y={300} w={330} size={52} start={S3 + 10} end={S3 + 70} color={VIO} weight={900}>wide</Say>
      )}
      <Say x={760} y={300} w={330} size={52} start={S3 + 70} color={VIO} weight={900}>then tall</Say>
      <TrapCard y={110} h={100} start={l(0, 'twelve')} end={S3} value="12"><TrapNote y={125} start={l(0, 'top')}>top triangle</TrapNote></TrapCard>
      <TrapCard y={225} h={100} start={l(0, 'twenty')} end={S3} value="27"><TrapNote y={240} start={l(0, 'bottom')}>bottom right one</TrapNote></TrapCard>
      <TrapCard y={365} h={100} start={l(1, 'thirty')} value="30"><TrapNote y={380} start={l(1, 'two')}>2/5 of 75</TrapNote></TrapCard>
      <TrapCard y={480} h={100} start={l(1, 'forty')} value="45"><TrapNote y={495} start={l(1, 'three')}>3/5 of 75</TrapNote></TrapCard>
      <TrapCard y={595} h={165} start={l(2, 'side')} value="">
        <TrapNote x={COL + 28} y={610} start={l(2, 'side')}>side fraction</TrapNote>
        <TrapNote x={COL + 28} y={675} start={l(2, 'area', 0, 0)}>used as area fraction ✗</TrapNote>
      </TrapCard>
      <Say y={115} start={l(3, 'fraction')} size={56} color={GRN} weight={900}>a copy shrinks twice</Say>
      <Row y={200} parts={[[fr(2, 5), l(3, 'for')], [T`\times`, l(3, 'use')], [fr(2, 5), l(3, 'twice')]]} />
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const p = cut(V_OFF);
  const l = (i: number, ph: string, sk = 0, nth = 0) => wf(scene, i, ph, sk, 0, nth);
  const dE = l(1, 'parallel');
  const eF = l(1, 'parallel', 0, 1);
  return (
    <>
      <Fig t={V_OFF} lab={ALL} ch={[dE, eF]} />
      <Shade pts={[p.D, p.E, p.F, PB]} color={GREENF} start={l(1, 'd e f b')} />
      <NotScale />
      <Chip y={150} x={COL} start={0} color={GRN} size={60}>Your turn!</Chip>
      <Chip x={COL} y={290} start={l(0, 'hundred')} color={VIO}>area 112</Chip>
      <Chip x={COL} y={420} start={l(0, 'one', 0, 1)} color={GRN}><I>AD</I>&nbsp;:&nbsp;<I>DB</I>&nbsp;= 1 : 3</Chip>
      <Say y={590} start={l(1, 'd e f b')} size={72} color={VIO} weight={900}><I>DEFB</I> = ?</Say>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => {
  const p = cut(V_OFF);
  return (
    <>
      <Fig t={V_OFF} lab={ALL} ch={[0, 0]} />
      <Shade pts={[p.D, p.E, p.F, PB]} color={GREENF} start={0} />
      <NotScale />
      <Chip x={COL} y={110} start={0} color={VIO}>area 112</Chip>
      <Chip x={COL} y={220} start={0} color={GRN}><I>AD</I>&nbsp;:&nbsp;<I>DB</I>&nbsp;= 1 : 3</Chip>
      <Say y={335} start={0} size={64} color={VIO} weight={900}><I>DEFB</I> = ?</Say>
      <SmallCountdown scene={scene} x={1500} T={450} />
    </>
  );
};

const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = tw(f, at(scene, 0, 0.05), V_OFF, V_TO, 36);
  const p = cut(t);
  const l = (i: number, ph: string, sk = 0, nth = 0) => wf(scene, i, ph, sk, 0, nth);
  const end = lineEnd(scene, 4);
  const q = l(0, 'one fourth');
  const q2 = l(0, 'one fourth', 0, 1);
  const seven = l(1, 'seven', 0, 0);
  const sixtyThree = l(2, 'sixty three');
  const fortyTwo = l(4, 'forty two');
  return (
    <>
      <Shade pts={[PA, p.D, p.E]} color={VIOF} start={l(0, 'top')} />
      <Shade pts={[p.E, p.F, PC]} color={AMBF} start={l(2, 'other')} />
      <Shade pts={[p.D, p.E, p.F, PB]} color={GREENF} start={0} />
      <Fig t={t} lab={ALL} />
      <Br P={p.D} Q={p.E} n={[0, 1]} o={34} lo={132} lt={0.1} color={AMB} start={q} end={at(scene, 2)} label={<div style={{ textAlign: 'center' }}>{TexL(fr(1, 4), AMB)}<div style={{ fontSize: 48, marginTop: 14 }}>wide</div></div>} labelAt={q} />
      <Br P={[700, PA[1]]} Q={[700, p.D[1]]} n={[1, 0]} o={0} lo={150} color={BLU} start={q2} end={at(scene, 2)} label={TexL(fr(1, 4, '\\text{ tall}'), BLU)} labelAt={q2} />
      <Chip x={700} y={150} start={at(scene, 0, 0.05) + 36} end={q} color={VIO} soft>to scale</Chip>
      <Br P={p.E} Q={PC} n={NAC} o={0} lo={80} thick={11} color={AMB} start={l(2, 'three fourths')} label={TexL(fr(3, 4), AMB)} />
      <Dot P={[455, 246]} value="7" start={seven} color={VIO} size={96} />
      <Dot P={cen(p.E, p.F, PC)} value="63" start={sixtyThree} color={AMB} size={120} />
      <Row y={120} parts={[[fr(1, 16), l(1, 'sixteenth')], [T`\times 112`, l(1, 'hundred')], [T`= 7`, seven]]} />
      <Row y={290} parts={[[fr(9, 16), l(2, 'nine sixteenths')], [T`\times 112`, l(2, 'nine sixteenths') + 10], [T`= 9 \times 7`, l(2, 'nine', 0, 1)], [T`= 63`, sixtyThree]]} />
      <Row y={470} parts={[[T`7 + 63`, l(3, 'together')], [T`= 70`, l(3, 'seventy')]]} />
      <Row y={580} parts={[[T`112 - 70`, l(3, 'minus')], [T`= 42`, fortyTwo]]} lastColor={OK} />
      <Dot P={cen(p.D, p.E, p.F, PB)} value="42" start={fortyTwo} color={OK} size={150} />
      <Confetti x={1700} y={680} start={end} seed={42} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const p = cut(TO);
  const lift = ease(f, wf(scene, 0, 'cuts'), 40);
  const dx = 640 * lift;
  const dy = -20 * lift;
  const Z = (P: V2): V2 => [P[0] + dx, P[1] + dy];
  const copy = [PA, p.D, p.E].map(Z);
  const c0 = wf(scene, 0, 'line');
  return (
    <>
      <Svg op={ease(f, 0, 8)}>
        <polygon points={poly(PA, PB, PC)} fill="none" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        <line x1={p.D[0]} y1={p.D[1]} x2={p.E[0]} y2={p.E[1]} stroke={GRN} strokeWidth={8} strokeLinecap="round" opacity={ease(f, c0 + 20, 12)} />
        <polygon points={poly(copy[0], copy[1], copy[2])} fill={VIOF} stroke={VIO} strokeWidth={6} strokeLinejoin="round" opacity={ease(f, wf(scene, 0, 'cuts'), 6)} />
      </Svg>
      <Svg>
        <Chev P={p.D} Q={p.E} n={1} start={c0 + 24} />
        <Chev P={p.F} Q={PC} n={1} start={c0 + 24} />
      </Svg>
      <Say x={820} y={395} w={640} center size={60} start={wf(scene, 0, 'small')} color={VIO} weight={900}>a small copy</Say>
      <Say x={COL} y={500} w={730} size={60} start={wf(scene, 1, 'multiply')} color={GRN} weight={900} center>side fraction</Say>
      <Say x={COL} y={580} w={730} size={72} start={wf(scene, 1, 'by')} color={C.ink} weight={900} center>×</Say>
      <Say x={COL} y={670} w={730} size={60} start={wf(scene, 1, 'itself')} color={GRN} weight={900} center>side fraction</Say>
      <SignOff start={at(scene, 2, 0.35)} text="See you soon!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  sol1: Sol1,
  sol1b: Sol1b,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb` -> poster.jpg): the off-scale figure, DEFB shaded with "?", chips "2 : 3" and "75". No answer, no grid.
export const Thumb: React.FC = () => {
  const p = cut(OFF);
  const c = cen(p.D, p.E, p.F, PB);
  const halo = { stroke: '#f6f7fb', strokeWidth: 26, paintOrder: 'stroke' as const, strokeLinejoin: 'round' as const };
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Size the', <span key="l">Leaning <span style={{ color: RED }}>Shape</span></span>]}>
      <svg width={700} height={600} viewBox="-10 90 1230 800" style={{ overflow: 'visible' }}>
        <polygon points={poly(PA, PB, PC)} fill="#fff" stroke={INK} strokeWidth={12} strokeLinejoin="round" />
        <polygon points={poly(p.D, p.E, p.F, PB)} fill="rgba(12,194,129,0.35)" stroke={GRN} strokeWidth={14} strokeLinejoin="round" />
        {[p.D, p.E, p.F].map((P, i) => <circle key={i} cx={P[0]} cy={P[1]} r={20} fill={GRN} stroke="#fff" strokeWidth={6} />)}
        <text x={c[0]} y={c[1]} fontSize={260} fontWeight={900} fill={RED} textAnchor="middle" dominantBaseline="central" {...halo}>?</text>
        <g transform="translate(700 230)">
          <rect x={0} y={-60} width={330} height={120} rx={60} fill={VIO} />
          <text x={165} y={4} fontSize={90} fontWeight={900} fill="#fff" textAnchor="middle" dominantBaseline="central">2 : 3</text>
        </g>
        <g transform="translate(540 650)">
          <rect x={0} y={-60} width={290} height={120} rx={60} fill="#fff" stroke={VIO} strokeWidth={10} />
          <text x={145} y={4} fontSize={90} fontWeight={900} fill={VIO} textAnchor="middle" dominantBaseline="central">75</text>
        </g>
        <text x={590} y={850} fontSize={64} fontWeight={800} fill={VIO} textAnchor="middle" dominantBaseline="central">not to scale</text>
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
