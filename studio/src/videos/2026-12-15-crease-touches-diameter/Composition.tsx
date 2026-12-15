import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { createContext, useContext } from 'react';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-15-crease-touches-diameter';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const RED = C.red;
const AMB = C.amber;
const BLU = C.blue;
const INK = '#333333';
const VT = 'rgba(123, 97, 255, 0.16)';
const RX = 1000; // right panel x

type Pt = [number, number];
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];

/** Scene-relative frame of a spoken phrase in line i (word timing from words.json). */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/[^a-z0-9'-]+/).filter(Boolean);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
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

// ---------- geometry (math units; 1 unit = 60 px, O at screen (620, 520)) ----------
const U = 60, CX = 620, CY = 520;
const S = (x: number, y: number): Pt => [CX + U * x, CY - U * y];
const lerp = (a: Pt, b: Pt, t: number): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

function mkGeom(r: number, opx: number) {
  const L = Math.hypot(opx, r);
  const n: Pt = [-opx / L, r / L];
  const d = L / 2;
  const h = Math.sqrt(Math.max(0, r * r - d * d));
  const m: Pt = [n[0] * d, n[1] * d];
  const Xu: Pt = [m[0] - h * n[1], m[1] + h * n[0]];
  const Yu: Pt = [m[0] + h * n[1], m[1] - h * n[0]];
  const th = Math.atan2(n[1], n[0]);
  const al = Math.acos(Math.min(1, d / r));
  const arc = (a0: number, a1: number, k: number) =>
    Array.from({ length: k + 1 }, (_, i) => {
      const a = a0 + ((a1 - a0) * i) / k;
      return [r * Math.cos(a), r * Math.sin(a)] as Pt;
    });
  const cap = arc(th - al, th + al, 56); // Y ... X
  const rest = arc(th + al, th - al + 2 * Math.PI, 120); // X ... around ... Y
  const refl = (p: Pt, t: number): Pt => {
    const s = p[0] * n[0] + p[1] * n[1] - d;
    const k = s * (1 - Math.cos(Math.PI * t));
    return [p[0] - k * n[0], p[1] - k * n[1]];
  };
  const sn: Pt = [n[0], -n[1]]; // crease normal, screen coordinates (points away from O)
  return {
    r, opx, n, sn, d, h, cap, rest, refl,
    O: S(0, 0), A: S(-r, 0), B: S(r, 0), P: S(-opx, 0), Op: S(-opx, r), M: S(m[0], m[1]), X: S(Xu[0], Xu[1]), Y: S(Yu[0], Yu[1]),
  };
}
type G = ReturnType<typeof mkGeom>;
const G_OFF = mkGeom(5, 1.5); // pre-pause, off scale on purpose (verify.py)
const G_ON = mkGeom(5, 3);
const GV_OFF = mkGeom(4, 2);
const GV_ON = mkGeom(4, 3);

const path = (pts: Pt[], close = true) =>
  pts.map((p, i) => `${i ? 'L' : 'M'}${S(p[0], p[1])[0].toFixed(1)} ${S(p[0], p[1])[1].toFixed(1)}`).join('') + (close ? 'Z' : '');

const place = (cx: number, cy: number, s: number) => `translate(${cx - CX * s} ${cy - CY * s}) scale(${s})`;

// ---------- svg primitives ----------
const ScaleCtx = createContext(1);

const Tx: React.FC<{ x: number; y: number; start?: number; end?: number; size?: number; color?: string; anchor?: 'start' | 'middle' | 'end'; italic?: boolean; weight?: number; children: React.ReactNode }> = ({
  x, y, start = 0, end = INF, size = 48, color = INK, anchor = 'middle', italic = false, weight = 900, children,
}) => {
  const f = useCurrentFrame();
  const sc = useContext(ScaleCtx);
  if (f < start || f >= end) return null;
  return (
    <text x={x} y={y} fontSize={size / sc} fontWeight={weight} fontStyle={italic ? 'italic' : 'normal'} fill={color} textAnchor={anchor}
      stroke="#f6f7fb" strokeWidth={9 / sc} paintOrder="stroke" strokeLinejoin="round" opacity={ease(f, start, 8) * (1 - ease(f, end - 7, 7))}>
      {children}
    </text>
  );
};
const Pl: React.FC<{ x: number; y: number; start?: number; end?: number; color?: string; anchor?: 'start' | 'middle' | 'end'; children: React.ReactNode }> = (p) => (
  <Tx {...p} italic color={p.color ?? INK} />
);

const Ln: React.FC<{ a: Pt; b: Pt; start: number; end?: number; color: string; w?: number; dash?: string; dur?: number; glow?: number; cap?: boolean }> = ({
  a, b, start, end = INF, color, w = 8, dash, dur = 14, glow, cap = true,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const e = lerp(a, b, ease(f, start, dur));
  const o = 1 - ease(f, end - 7, 7);
  const g = glow !== undefined && f >= glow ? 0.22 + 0.14 * Math.sin((f - glow) / 5) : 0;
  return (
    <g opacity={o}>
      {g > 0 && <line x1={a[0]} y1={a[1]} x2={e[0]} y2={e[1]} stroke={color} strokeWidth={w + 22} strokeLinecap="round" opacity={g} />}
      <line x1={a[0]} y1={a[1]} x2={e[0]} y2={e[1]} stroke={color} strokeWidth={w} strokeDasharray={dash} strokeLinecap={cap ? 'round' : 'butt'} />
    </g>
  );
};
const Dt: React.FC<{ p: Pt; start: number; end?: number; color?: string; r?: number; pulse?: boolean }> = ({ p, start, end = INF, color = INK, r = 11, pulse = false }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const ph = ((f - start) % 30) / 30;
  return (
    <g opacity={1 - ease(f, end - 7, 7)}>
      {pulse && <circle cx={p[0]} cy={p[1]} r={r + 6 + ph * 34} fill="none" stroke={color} strokeWidth={5} opacity={1 - ph} />}
      <circle cx={p[0]} cy={p[1]} r={r * Math.min(1.15, pop(f, start))} fill={color} stroke="#fff" strokeWidth={3} />
    </g>
  );
};
const Fill: React.FC<{ pts: Pt[]; start: number; end?: number; color: string; stroke?: string; op?: number }> = ({ pts, start, end = INF, color, stroke, op = 1 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <polygon points={pts.map((p) => p.join(',')).join(' ')} fill={color} stroke={stroke} strokeWidth={stroke ? 4 : 0} opacity={ease(f, start, 10) * (1 - ease(f, end - 7, 7)) * op} />;
};
/** Right-angle mark at vertex v, arms towards u1 and u2. */
const RA: React.FC<{ v: Pt; u1: Pt; u2: Pt; start: number; end?: number; s?: number }> = ({ v, u1, u2, start, end = INF, s = 30 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const nz = (u: Pt): Pt => {
    const l = Math.hypot(u[0] - v[0], u[1] - v[1]) || 1;
    return [(u[0] - v[0]) / l, (u[1] - v[1]) / l];
  };
  const a = nz(u1), b = nz(u2);
  const p1: Pt = [v[0] + a[0] * s, v[1] + a[1] * s], p3: Pt = [v[0] + b[0] * s, v[1] + b[1] * s], p2: Pt = [p1[0] + b[0] * s, p1[1] + b[1] * s];
  return <path d={`M${p1[0]} ${p1[1]}L${p2[0]} ${p2[1]}L${p3[0]} ${p3[1]}`} fill="none" stroke={INK} strokeWidth={5} opacity={ease(f, start, 8) * (1 - ease(f, end - 7, 7))} />;
};
/** n tick marks across a segment's midpoint (equal-length marks). */
const Tk: React.FC<{ a: Pt; b: Pt; start: number; n?: number; color?: string }> = ({ a, b, start, n = 1, color = INK }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const m = lerp(a, b, 0.5);
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const u: Pt = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
  const nrm: Pt = [-u[1], u[0]];
  return (
    <g opacity={ease(f, start, 8)}>
      {Array.from({ length: n }, (_, i) => {
        const c: Pt = [m[0] + u[0] * (i - (n - 1) / 2) * 14, m[1] + u[1] * (i - (n - 1) / 2) * 14];
        return <line key={i} x1={c[0] - nrm[0] * 14} y1={c[1] - nrm[1] * 14} x2={c[0] + nrm[0] * 14} y2={c[1] + nrm[1] * 14} stroke={color} strokeWidth={6} strokeLinecap="round" />;
      })}
    </g>
  );
};

// ---------- the figure ----------
const Fig: React.FC<{
  g: G; tf?: string; scale?: number; fold?: number; flap?: number; mirror?: number; opacity?: number; labels?: boolean; crease?: number;
  w?: number; h?: number; view?: string; children?: React.ReactNode;
}> = ({ g, tf = '', scale = 1, fold = 1, flap = 1, mirror = 0, opacity = 1, labels = true, crease, w = 1920, h = 1080, view, children }) => {
  const R = g.r * U;
  const capPts = g.cap;
  const flapPts = g.cap.map((p) => g.refl(p, fold));
  const cr = crease ?? flap;
  return (
    <ScaleCtx.Provider value={scale}>
      <svg width={w} height={h} viewBox={view ?? '0 0 1920 1080'} style={{ position: 'absolute', left: 0, top: 0, opacity }}>
        <defs>
          <filter id="dsh" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="8" stdDeviation="12" floodColor="#1e2850" floodOpacity="0.16" /></filter>
        </defs>
        <g transform={tf}>
          <circle cx={g.O[0]} cy={g.O[1]} r={R} fill="#fff" filter="url(#dsh)" />
          {flap > 0 ? (
            <>
              <path d={path(capPts)} fill={C.bg} stroke="#b3b9c9" strokeWidth={4} strokeDasharray="12 10" opacity={flap} />
              <path d={path(g.rest, false)} fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round" />
            </>
          ) : (
            <circle cx={g.O[0]} cy={g.O[1]} r={R} fill="none" stroke={INK} strokeWidth={5} />
          )}
          {mirror > 0 && <circle cx={g.Op[0]} cy={g.Op[1]} r={R} fill="none" stroke={VIO} strokeWidth={5} strokeDasharray="16 12" opacity={0.6 * mirror} />}
          {flap > 0 && (
            <g opacity={flap}>
              <path d={path(flapPts)} fill="#fff" />
              <path d={path(flapPts)} fill={VT} />
              <path d={path(flapPts, false)} fill="none" stroke={VIO} strokeWidth={7} strokeLinecap="round" />
            </g>
          )}
          <line x1={g.A[0]} y1={g.A[1]} x2={g.B[0]} y2={g.B[1]} stroke={INK} strokeWidth={5} strokeLinecap="round" />
          {cr > 0 && <line x1={g.X[0]} y1={g.X[1]} x2={g.Y[0]} y2={g.Y[1]} stroke={GRN} strokeWidth={8} strokeDasharray="20 12" opacity={cr} />}
          {[g.A, g.B, g.O, g.P].map((p, i) => <circle key={i} cx={p[0]} cy={p[1]} r={9} fill={INK} />)}
          {labels && (
            <>
              <Pl x={g.A[0] - 14} y={g.A[1] + 50} anchor="end">A</Pl>
              <Pl x={g.B[0] + 22} y={g.B[1] + 16} anchor="start">B</Pl>
              <Pl x={g.O[0]} y={g.O[1] + 54}>O</Pl>
              <Pl x={g.P[0] + 6} y={g.P[1] + 54} anchor="end">P</Pl>
            </>
          )}
          {children}
        </g>
      </svg>
    </ScaleCtx.Provider>
  );
};

// ---------- html building blocks ----------
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; pulse?: boolean }> = ({
  x, y, start, end = INF, tex, size = 56, color = C.ink, pulse = false,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const pz = pulse ? 1 + 0.05 * Math.sin(f / 5) : 1;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transformOrigin: '0 50%', transform: `translateY(${(1 - ease(f, start, 12)) * 16}px) scale(${pz})`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};
type Part = [string | React.ReactNode, number];
/** Parts on one baseline, each fading in at its own frame (a number shows only when said). Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; color?: string; lastColor?: string; end?: number; pulse?: boolean }> = ({
  x, y, parts, size = 56, color = C.ink, lastColor, end = INF, pulse = false,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  const pz = pulse ? 1 + 0.04 * Math.sin(f / 5) : 1;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 10, alignItems: 'center', transformOrigin: '0 50%', transform: `scale(${pz})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.8, fontWeight: 800, color: C.ink }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};
const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 48, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `scale(${Math.min(1.08, p)})`, transformOrigin: '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : '4px solid transparent', borderRadius: 999, padding: '6px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};
const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = C.ink, weight = 800, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};
/** KaTeX label placed on the figure (identity-transform scenes only), centred on (x, y). */
const HL: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string }> = ({ x, y, start, end = INF, tex, size = 56, color = INK }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: 'translate(-50%, -50%)', whiteSpace: 'nowrap', background: 'rgba(246,247,251,0.82)', borderRadius: 14, padding: '0 8px', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};
const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string }> = ({ x, y, w, h, start, end = INF, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 26, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: ease(f, from, 10) * (1 - ease(f, to - 8, 8)) }}>{children}</div>;
};
const Badge: React.FC<{ x: number; y: number; tex: string; start: number }> = ({ x, y, tex, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x - 130, top: y - 130, width: 260, height: 260, borderRadius: '50%', background: OK, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${pop(f, start)})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      <Tex tex={tex} size={96} color="#fff" />
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);
const V: React.FC<{ children: React.ReactNode }> = ({ children }) => <span style={{ fontStyle: 'italic', fontWeight: 900 }}>{children}</span>;
const Ov: React.FC<{ children: React.ReactNode }> = ({ children }) => <span style={{ fontStyle: 'italic', fontWeight: 900, display: 'inline-block', lineHeight: 1.05, borderTop: '3px solid currentColor' }}>{children}</span>;

// ---------- question card + choice chips ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x: number; y: number; w: number; m?: number[] }> = ({ x, y, w, m = [] }) => {
  const f = useCurrentFrame();
  const q = (i: number) => m[i] ?? INF;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 700, lineHeight: 1.3, ...fadeUp(f, 0, 8) }}>
      A paper disk has {mk(q(0), <>center <V>O</V></>)} and {mk(q(1), 'radius 5')}. {mk(q(2), <><Ov>AB</Ov> is a diameter</>)}, and <V>P</V> is the point on <Ov>AB</Ov> with {mk(q(3), <><V>AP</V> = 2</>)}. The disk is folded along a straight crease, and {mk(q(4), <>the folded part of its edge just touches <Ov>AB</Ov> at <V>P</V> and nowhere else</>)}. How long is the crease?
    </div>
  );
};
const CH: [string, string][] = [['A', T`\sqrt{34}`], ['B', T`\sqrt{66}`], ['C', T`2\sqrt{17}`], ['D', T`\sqrt{71}`], ['E', T`5\sqrt{3}`]];
const ChoiceChips: React.FC<{ x: number; y: number; pulses?: number[]; tickB?: number; start?: number; split?: boolean }> = ({ x, y, pulses = [], tickB = INF, start = 0, split = false }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', flexWrap: 'wrap', gap: split ? '14px 18px' : 22, width: split ? 880 : undefined, ...fadeUp(f, start, 8) }}>
      {CH.map(([L, tex], i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const ok = i === 1 && f >= tickB;
        const gp = ok ? Math.min(1.12, pop(f, tickB)) : 1;
        return (
          <div key={i} style={{ background: ok ? OK : C.card, color: ok ? '#fff' : C.ink, border: `4px solid ${ok ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 24px', fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', gap: 14, whiteSpace: 'nowrap',
            boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * gp})` }}>
            <span style={{ color: ok ? '#fff' : C.muted }}>{L}</span>
            <Tex tex={tex} size={48} color={ok ? '#fff' : C.ink} />
            {ok && <span>✓</span>}
          </div>
        );
      })}
    </div>
  );
};

// ---------- shared figure overlays ----------
/** Pre-pause labels on the off-scale figure. */
const PreLabels: React.FC<{ g: G; five?: number; two?: number; crease?: number; chord?: boolean }> = ({ g, five = INF, two = INF, crease = INF }) => (
  <>
    <Ln a={g.O} b={g.B} start={five} color={AMB} w={9} />
    <Tx x={(g.O[0] + g.B[0]) / 2 + 20} y={g.O[1] - 22} start={five} color={AMB}>5</Tx>
    <Ln a={g.A} b={g.P} start={two} color={BLU} w={9} />
    <Tx x={(g.A[0] + g.P[0]) / 2} y={g.A[1] + 62} start={two} color={BLU}>2</Tx>
    <Tx x={g.M[0] + g.sn[0] * 105} y={g.M[1] + g.sn[1] * 105 + 14} start={crease} color={GRN}>crease ?</Tx>
  </>
);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const g = G_OFF;
  const touch = wf(scene, 0, 'touches');
  const cl = wf(scene, 0, 'crease length');
  const f = useCurrentFrame();
  const q = pop(f, cl);
  return (
    <Fig g={g} tf="translate(340 0)">
      <Dt p={g.P} start={touch} color={VIO} r={14} pulse />
      {f >= cl && (
        <text x={g.M[0] + g.sn[0] * 80} y={g.M[1] + g.sn[1] * 80 + 40} fontSize={120} fontWeight={900} fill={GRN} textAnchor="middle" stroke="#f6f7fb" strokeWidth={9} paintOrder="stroke" opacity={Math.min(1, q)}
          transform={`scale(${Math.min(1.1, q)})`} style={{ transformBox: 'fill-box', transformOrigin: 'center' }}>?</text>
      )}
    </Fig>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = G_OFF;
  const k = ease(f, 0, 26);
  const s = 1 - 0.2 * k;
  const tf = place(960 - 400 * k, 520 - 50 * k, s);
  const l4 = scene.lines[3].from;
  const fSlow = wf(scene, 3, 'folded');
  // open, then fold down onto the disk (only this drawing: the figure is off scale on purpose)
  const foldT = f < l4 ? 1 : f < fSlow ? 1 - ease(f, l4, 10) : ease(f, fSlow, 40);
  const pulses = [wf(scene, 4, 'choice a'), wf(scene, 4, 'choice b'), wf(scene, 5, 'choice c'), wf(scene, 5, 'choice d'), wf(scene, 5, 'choice e')];
  return (
    <>
      <Fig g={g} tf={tf} scale={s} fold={foldT}>
        <PreLabels g={g} five={wf(scene, 1, 'five')} two={wf(scene, 2, 'equal to two', 2)} crease={wf(scene, 3, 'touches')} />
        <Dt p={g.P} start={wf(scene, 3, 'at p', 1)} color={VIO} r={14} pulse />
      </Fig>
      <QCard x={RX} y={100} w={880} m={[wf(scene, 1, 'center'), wf(scene, 1, 'radius'), wf(scene, 2, 'diameter'), wf(scene, 2, 'equal'), wf(scene, 3, 'folded')]} />
      <ChoiceChips x={60} y={745} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const g = G_OFF;
  const glow = wf(scene, 0, 'find');
  return (
    <>
      <Fig g={g} tf={place(560, 470, 0.8)} scale={0.8}>
        <PreLabels g={g} five={0} two={0} crease={0} />
        <Ln a={g.X} b={g.Y} start={glow} color={GRN} w={9} glow={glow} dur={1} />
      </Fig>
      <Label x={RX} y={110} start={wf(scene, 0, 'key')} size={56} weight={900}>What we know</Label>
      <Chip x={RX} y={215} start={wf(scene, 0, 'radius')} color={AMB} soft>radius 5</Chip>
      <Chip x={RX} y={315} start={wf(scene, 0, 'a p', 0)} color={BLU} soft><span><V>AP</V> = 2</span></Chip>
      <Chip x={RX} y={415} start={wf(scene, 0, 'folded')} color={VIO} soft>folded edge meets <Ov>AB</Ov> only at <V>P</V></Chip>
      <Chip x={RX} y={535} start={glow} color={GRN}>goal: crease length</Chip>
      <ChoiceChips x={60} y={745} />
    </>
  );
};

// ---------- try1 ----------
const Pause: SceneComponent = ({ scene }) => {
  const g = G_OFF;
  return (
    <>
      <Fig g={g} tf={place(250, 430, 0.55)} scale={0.55}>
        <PreLabels g={g} five={0} two={0} crease={0} />
      </Fig>
      <QCard x={470} y={100} w={920} />
      <ChoiceChips x={60} y={745} />
      <Countdown scene={scene} seconds={5} x={1650} y={520} tick={TICK} />
    </>
  );
};

// ---------- solution 1: fold the circle ----------
const SolMirror: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = G_ON;
  const fa = wf(scene, 0, 'a fold');
  const wob = f >= fa ? 1 - 0.5 * Math.sin(Math.PI * Math.min(1, (f - fa) / 50)) : 1;
  const mir = ease(f, wf(scene, 0, 'mirror circle'), 30);
  const rad: Pt = [g.Op[0] + 300 * Math.cos((200 * Math.PI) / 180), g.Op[1] - 300 * Math.sin((200 * Math.PI) / 180)];
  const o2 = wf(scene, 1, 'o prime');
  return (
    <>
      <Fig g={g} fold={wob} mirror={mir} opacity={ease(f, 0, 15)}>
        <Ln a={g.Op} b={rad} start={wf(scene, 0, 'also')} color={VIO} w={7} />
        <Tx x={(g.Op[0] + rad[0]) / 2 - 14} y={(g.Op[1] + rad[1]) / 2 - 22} start={wf(scene, 0, 'five', 0, 0)} color={VIO}>5</Tx>
        <Dt p={g.Op} start={o2} color={VIO} r={13} />
        <Pl x={g.Op[0] + 24} y={g.Op[1] - 14} start={o2} color={VIO} anchor="start">O′</Pl>
        <Ln a={g.O} b={g.Op} start={wf(scene, 1, 'mirror image')} color="#8a91a0" w={5} dash="4 12" />
        <Ln a={lerp(g.M, g.Y, -0.07)} b={lerp(g.M, g.Y, 0.07)} start={wf(scene, 1, 'mirror image', 1)} color="#6f8fe8" w={16} />
      </Fig>
      <Label x={RX} y={230} start={wf(scene, 0, 'a mirror')} size={56} weight={900}>A fold is a mirror</Label>
      <Chip x={RX} y={350} start={wf(scene, 0, 'mirror circle')} color={VIO} soft>mirror circle: same size, 5</Chip>
      <Chip x={RX} y={470} start={wf(scene, 1, 'mirror image')} color={VIO}>O′ = mirror image of <V>O</V></Chip>
    </>
  );
};

const SolCenter: SceneComponent = ({ scene }) => {
  const g = G_ON;
  const OPm = lerp(g.P, g.O, 0.5);
  const r1 = wf(scene, 0, 'straight up');
  const rt = wf(scene, 1, 'right angle');
  const e3 = wf(scene, 2, 'o o prime');
  return (
    <>
      <Fig g={g} mirror={1}>
        <Dt p={g.Op} start={0} color={VIO} r={13} />
        <Pl x={g.Op[0] + 24} y={g.Op[1] - 14} color={VIO} anchor="start">O′</Pl>
        {/* L1 */}
        <Ln a={g.P} b={g.Op} start={r1} color={VIO} w={9} />
        <RA v={g.P} u1={g.Op} u2={g.B} start={r1 + 14} />
        <Tx x={g.P[0] - 26} y={(g.P[1] + g.Op[1]) / 2 + 16} start={wf(scene, 0, 'five above')} color={VIO} anchor="end">5</Tx>
        {/* L2 */}
        <Fill pts={[g.O, g.P, g.Op]} start={wf(scene, 1, 'triangle')} color="rgba(123,97,255,0.14)" />
        <Ln a={g.P} b={g.O} start={wf(scene, 1, 'o p is')} color={AMB} w={10} />
        <Tx x={OPm[0]} y={OPm[1] + 62} start={wf(scene, 1, 'three')} color={AMB}>3</Tx>
        <Ln a={g.A} b={g.P} start={wf(scene, 1, 'minus two')} end={wf(scene, 1, 'three')} color={BLU} w={9} />
        <Tx x={(g.A[0] + g.P[0]) / 2} y={g.A[1] + 62} start={wf(scene, 1, 'two')} color={BLU}>2</Tx>
        <Ln a={g.O} b={g.B} start={wf(scene, 1, 'five', 0)} end={wf(scene, 1, 'minus')} color={AMB} w={9} />
        <Tx x={(g.O[0] + g.B[0]) / 2 + 20} y={g.O[1] - 22} start={wf(scene, 1, 'five')} color={AMB}>5</Tx>
        <RA v={g.P} u1={g.Op} u2={g.O} start={rt} />
        {/* L3 */}
        <Ln a={g.O} b={g.Op} start={e3} color={INK} w={7} />
      </Fig>
      <HL x={g.M[0] + 122} y={g.M[1] + 32} start={wf(scene, 2, 'root thirty-four')} tex={T`\sqrt{34}`} />
      <Chip x={RX} y={150} start={wf(scene, 0, 'touches')} color={VIO} soft>circle touches <Ov>AB</Ov> at <V>P</V></Chip>
      <Chip x={RX} y={250} start={r1} color={VIO} soft>radius to <V>P</V> stands straight up</Chip>
      <EqSplit x={RX} y={360} parts={[[T`5 - 2 =`, wf(scene, 1, 'five')], [T`3`, wf(scene, 1, 'three')]]} lastColor={AMB} />
      <EqSplit x={RX} y={470} parts={[[T`(OO')^2 =`, wf(scene, 2, 'squared')], [T`9`, wf(scene, 2, 'nine')], [T`+ 25`, wf(scene, 2, 'twenty-five')]]} />
      <EqSplit x={RX} y={560} parts={[[T`=`, wf(scene, 2, 'thirty-four')], [T`34`, wf(scene, 2, 'thirty-four')]]} />
      <EqSplit x={RX} y={660} parts={[[T`OO' =`, wf(scene, 2, 'o o prime is', 2)], [T`\sqrt{34}`, wf(scene, 2, 'thirty-four', 0, 0, 1)]]} />
    </>
  );
};

const SolCrease: SceneComponent = ({ scene }) => {
  const g = G_ON;
  const f = useCurrentFrame();
  const L5 = at(scene, 4);
  const L8 = wf(scene, 7, 'sixty-six');
  const end = lineEnd(scene, 7);
  const half = lerp(g.M, g.Y, 0.5);
  const l1 = at(scene, 0, 0.1);
  const pop8 = f >= L8 ? 1 + 0.06 * Math.sin(Math.min(1, (f - L8) / 30) * Math.PI) : 1;
  void pop8;
  return (
    <>
      <Fig g={g} mirror={1} crease={0}>
        <Dt p={g.Op} start={0} color={VIO} r={13} />
        <Pl x={g.Op[0] + 24} y={g.Op[1] - 14} color={VIO} anchor="start">O′</Pl>
        <Ln a={g.O} b={g.Op} start={l1} color={INK} w={6} />
        <Ln a={g.X} b={g.Y} start={l1} color={GRN} w={10} glow={L8} />
        <RA v={g.M} u1={g.O} u2={g.Y} start={wf(scene, 0, 'perpendicular')} />
        <Tk a={g.O} b={g.M} start={wf(scene, 0, 'bisector')} />
        <Tk a={g.M} b={g.Op} start={wf(scene, 0, 'bisector')} />
        {/* L3-L4 */}
        <Fill pts={[g.O, g.M, g.Y]} start={wf(scene, 3, 'right triangle')} color="rgba(12,194,129,0.16)" />
        <Ln a={g.O} b={g.Y} start={wf(scene, 2, 'draw')} color="#5c8f86" w={8} />
        <Tx x={lerp(g.O, g.Y, 0.55)[0] + 62} y={lerp(g.O, g.Y, 0.55)[1] + 30} start={wf(scene, 2, 'five')} color="#3d7068">5</Tx>
        <Tx x={half[0] + 15} y={half[1] - 45} start={wf(scene, 3, 'half')} color={GRN} size={48}>half crease</Tx>
      </Fig>
      <HL x={648} y={401} start={wf(scene, 1, 'root thirty-four')} end={wf(scene, 2, 'now')} tex={T`\dfrac{\sqrt{34}}{2}`} />
      {/* right panel */}
      <Win from={0} to={L5}>
        <Chip x={RX} y={170} start={wf(scene, 0, 'perpendicular')} color={GRN} soft><span>crease ⟂ bisector of <V>OO′</V></span></Chip>
        <EqSplit x={RX} y={280} parts={[[T`OM =`, wf(scene, 1, 'sits')], [T`\dfrac{\sqrt{34}}{2}`, wf(scene, 1, 'over')]]} />
      </Win>
      <EqSplit x={RX} y={180} parts={[[T`(\text{half})^2 =`, wf(scene, 4, 'squared')], [T`25`, wf(scene, 4, 'twenty-five')], [T`- \dfrac{34}{4}`, wf(scene, 4, 'thirty-four')]]} />
      <EqSplit x={RX} y={320} parts={[[T`\text{crease}^2 =`, wf(scene, 5, 'multiplies')], [T`4 \times (\text{half})^2`, wf(scene, 5, 'four')]]} />
      <EqSplit x={RX} y={420} size={52} parts={[[T`= 4 \times 25 - 4 \times \dfrac{34}{4}`, wf(scene, 5, 'four') + 8]]} />
      <EqSplit x={RX} y={515} parts={[[T`=`, wf(scene, 5, 'one hundred')], [T`100 -`, wf(scene, 5, 'one hundred')], [T`34`, wf(scene, 5, 'thirty-four')]]} />
      <Eq x={RX} y={600} start={wf(scene, 6, 'whole')} end={L8} tex={T`\text{crease} = \sqrt{\,?\,}`} pulse />
      <EqSplit x={RX} y={600} parts={[[T`\text{crease} =`, L8], [T`\sqrt{66}`, L8 + 4]]} lastColor={OK} size={64} />
      <Confetti x={1500} y={560} start={end} seed={4} />
      <Win from={L8} to={INF}>
        <ChoiceChips x={RX} y={705} split tickB={wf(scene, 7, 'choice b')} />
      </Win>
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: the rhombus ----------
const Sol2: SceneComponent = ({ scene }) => {
  const g = G_ON;
  const f = useCurrentFrame();
  const l1 = wf(scene, 0, 'never move');
  const wob = f >= l1 && f < l1 + 70 ? 1 - Math.sin(Math.PI * Math.min(1, (f - l1) / 70)) * 0.9 : 1;
  const f5 = [wf(scene, 1, 'five'), wf(scene, 1, 'five', 0, 0, 1)];
  const lab = (a: Pt, b: Pt, side: number): Pt => {
    const m = lerp(a, b, 0.5);
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    return [m[0] + (-(b[1] - a[1]) / l) * 40 * side, m[1] + ((b[0] - a[0]) / l) * 40 * side + 16];
  };
  const rh = wf(scene, 2, 'rhombus');
  const l4 = at(scene, 3), l5 = at(scene, 4), l6 = at(scene, 5), l7 = at(scene, 6);
  const OX = lab(g.O, g.X, 1), OY = lab(g.O, g.Y, -1), PX = lab(g.Op, g.X, -1), PY = lab(g.Op, g.Y, 1);
  return (
    <>
      <Fig g={g} mirror={1} fold={wob} crease={0.0} flap={0.35}>
        <Dt p={g.Op} start={0} color={VIO} r={11} />
        <Fill pts={[g.O, g.X, g.Op, g.Y]} start={rh} color="rgba(123,97,255,0.2)" />
        <Ln a={g.O} b={g.X} start={f5[0]} color={INK} w={7} />
        <Ln a={g.O} b={g.Y} start={f5[0]} color={INK} w={7} />
        <Ln a={g.Op} b={g.X} start={f5[1]} color={VIO} w={7} />
        <Ln a={g.Op} b={g.Y} start={f5[1]} color={VIO} w={7} />
        <Tx x={lerp(g.O, g.X, 0.5)[0]} y={lerp(g.O, g.X, 0.5)[1] - 44} start={f5[0]} color={INK}>5</Tx>
        <Tx x={OY[0] + 10} y={OY[1] - 20} start={f5[0]} color={INK}>5</Tx>
        <Tx x={PX[0] - 4} y={PX[1] - 14} start={f5[1]} color={VIO}>5</Tx>
        <Tx x={PY[0] + 14} y={PY[1] - 10} start={f5[1]} color={VIO}>5</Tx>
        <Ln a={g.X} b={g.Y} start={l4} color={GRN} w={9} />
        <Ln a={g.O} b={g.Op} start={l4} color={INK} w={6} />
        <RA v={g.M} u1={g.O} u2={g.Y} start={l4 + 14} />
        <Tk a={g.O} b={g.M} start={l4 + 28} />
        <Tk a={g.M} b={g.Op} start={l4 + 28} />
        <Tk a={g.X} b={g.M} start={l4 + 28} n={2} />
        <Tk a={g.M} b={g.Y} start={l4 + 28} n={2} />
        <Dt p={g.X} start={0} color={GRN} r={13} pulse />
        <Dt p={g.Y} start={0} color={GRN} r={13} pulse />
        <Pl x={g.X[0] - 20} y={g.X[1] - 14} anchor="end" color={GRN}>X</Pl>
        <Pl x={g.Y[0] + 24} y={g.Y[1] - 12} anchor="start" color={GRN}>Y</Pl>
        <Pl x={g.Op[0] + 24} y={g.Op[1] - 14} anchor="start" color={VIO}>O′</Pl>
      </Fig>
      <EqSplit x={RX} y={190} parts={[[T`OO' =`, wf(scene, 6, 'o o prime')], [T`\sqrt{34}`, wf(scene, 6, 'root')]]} />
      <Chip x={RX} y={400} start={l5} end={l7} color={INK} soft><span>d₁ = <V>OO′</V> (black)</span></Chip>
      <Chip x={RX} y={485} start={l5} end={l7} color={GRN} soft><span>d₂ = crease (green)</span></Chip>
      <Chip x={RX} y={180} start={rh + 6} color={VIO} end={l5}>rhombus: all sides 5</Chip>
      <Chip x={RX} y={180} start={wf(scene, 3, 'diagonals')} end={l5} color={GRN} soft>diagonals cross at ⟂, halve</Chip>
      <EqSplit x={RX} y={170} end={l6} parts={[[T`\left(\dfrac{d_1}{2}\right)^2`, wf(scene, 4, 'half')], [T`+ \left(\dfrac{d_2}{2}\right)^2`, wf(scene, 4, 'other')], [T`= 5^2`, wf(scene, 4, 'five')]]} size={52} />
      <EqSplit x={RX} y={290} end={l6} parts={[[T`= 25`, wf(scene, 4, 'twenty-five')]]} />
      <Chip x={RX} y={200} start={wf(scene, 5, 'times')} end={l7} color={GRN}>× 4</Chip>
      <EqSplit x={RX + 190} y={190} end={l7} parts={[[T`d_1^2`, wf(scene, 5, 'diagonal')], [T`+ d_2^2`, wf(scene, 5, 'other')], [T`= 100`, wf(scene, 5, 'hundred')]]} />
      <EqSplit x={RX} y={300} parts={[[T`\text{crease}^2 =`, wf(scene, 6, 'crease squared')], [T`100 -`, wf(scene, 6, 'hundred')], [T`34`, wf(scene, 6, 'thirty-four', 0, 0, 1)]]} />
      <EqSplit x={RX} y={400} parts={[[T`= 66`, wf(scene, 7, 'sixty-six')]]} />
      <EqSplit x={RX} y={500} parts={[[T`\text{crease} =`, wf(scene, 7, 'root')], [T`\sqrt{66}`, wf(scene, 7, 'root', 0, 8)]]} lastColor={OK} size={64} />
      <Card x={RX} y={640} w={880} h={190} start={wf(scene, 8, 'whenever')} color={VIO} />
      <Label x={RX + 36} y={656} w={810} start={wf(scene, 8, 'whenever')} size={48} weight={800}>Two same-size circles cross → look for the rhombus</Label>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const g = G_ON;
  const f = useCurrentFrame();
  const t = (i: number, p: string, sk = 0) => wf(scene, i, p, sk);
  const radA = 40 * (Math.PI / 180);
  const Ru: Pt = [5 * Math.cos(radA), 5 * Math.sin(radA)];
  const R = S(Ru[0], Ru[1]);
  const Rm = lerp(g.O, R, 0.5);
  const rdir: Pt = [R[0] - g.O[0], R[1] - g.O[1]];
  const rl = Math.hypot(rdir[0], rdir[1]);
  const perp: Pt = [-rdir[1] / rl, rdir[0] / rl];
  const gh1: Pt = [Rm[0] + perp[0] * 270, Rm[1] + perp[1] * 270];
  const gh2: Pt = [Rm[0] - perp[0] * 130, Rm[1] - perp[1] * 130];
  const mv = ease(f, t(3, 'lays'), 36);
  const Rpos = lerp(R, g.O, mv);
  const bar = 70;
  return (
    <>
      <Fig g={g} tf={place(350, 470, 0.62)} scale={0.62} mirror={0.8}>
        <Dt p={g.Op} start={0} color={VIO} r={13} />
        <Pl x={g.Op[0] + 28} y={g.Op[1] - 14} color={VIO} anchor="start">O′</Pl>
        <Ln a={g.O} b={g.Op} start={t(0, 'o o prime')} color={RED} w={9} glow={t(0, 'o o prime')} dur={10} />
        <Ln a={g.X} b={g.Y} start={t(0, 'crease', 0)} color={GRN} w={11} glow={t(0, 'the crease')} dur={10} />
        <Ln a={g.A} b={g.P} start={t(1, 'but')} color={BLU} w={11} />
        <Tx x={(g.A[0] + g.P[0]) / 2} y={g.A[1] + 130} start={t(1, 'a p', 0)} color={BLU}>2</Tx>
        <Ln a={g.P} b={g.O} start={t(1, 'and')} color={AMB} w={11} />
        <Tx x={(g.P[0] + g.O[0]) / 2} y={g.P[1] + 130} start={t(1, 'three')} color={AMB}>3</Tx>
        <Ln a={gh1} b={gh2} start={t(2, 'puts')} end={INF} color={RED} w={9} dash="16 10" />
        <Ln a={g.O} b={R} start={t(2, 'halfway')} color="#8a91a0" w={7} />
        <Tk a={g.O} b={Rm} start={t(2, 'halfway')} color={RED} />
        <Tk a={Rm} b={R} start={t(2, 'halfway')} color={RED} />
        <Dt p={Rpos} start={t(3, 'edge')} color={RED} r={14} />
      </Fig>
      {/* trap cards */}
      <Card x={680} y={90} w={1200} h={92} start={t(0, 'choice a')} />
      <Eq x={716} y={98} start={t(0, 'root')} tex={T`\text{A: } \sqrt{34} = OO'`} />
      <Label x={1400} y={108} start={t(0, 'the crease')} size={48} color={RED}>≠ crease</Label>
      <Card x={680} y={196} w={1200} h={92} start={t(1, 'choice d')} />
      <EqSplit x={716} y={204} parts={[[T`\text{D: } \sqrt{71} \quad OP = 2`, t(1, 'root')], [rc('✗'), t(1, 'to two')], [T`\to\; OP = 3`, t(1, 'and o p')], [gcv('✓'), t(1, 'three')]]} />
      <Card x={680} y={302} w={1200} h={150} start={t(2, 'choice e')} />
      <Eq x={716} y={310} start={t(2, 'five')} tex={T`\text{E: } 5\sqrt{3}`} />
      <Label x={1130} y={324} start={t(2, 'puts')} size={48} color={RED}>halfway: ✗</Label>
      <Label x={716} y={386} start={t(3, 'lays')} size={48} color={RED} w={1130}>edge onto <V>O</V>, not touching at <V>P</V></Label>
      <Card x={680} y={466} w={1200} h={140} start={t(4, 'choice c')} />
      <EqSplit x={716} y={470} parts={[[T`\text{C: } 2\sqrt{17}`, t(4, 'two')], [T`= \sqrt{68}`, t(4, 'is root')]]} />
      <Win from={t(4, 'just')} to={INF}>
        <div style={{ position: 'absolute', left: 716, top: 560, width: bar * 8.124, height: 24, background: GRN, borderRadius: 12 }} />
        <div style={{ position: 'absolute', left: 716 + bar * 8.124 - 2, top: 560, width: bar * (8.246 - 8.124) + 2, height: 24, background: RED, borderRadius: 12 }} />
        <div style={{ position: 'absolute', left: 716 + bar * 8.246 + 40, top: 534, whiteSpace: 'nowrap' }}>
          <Tex tex={T`\textcolor{#21c45d}{\sqrt{66}} < \textcolor{#ef4343}{\sqrt{68}}`} size={48} />
        </div>
      </Win>
      <Card x={680} y={622} w={1200} h={150} start={t(5, "that's")} color={RED} />
      <EqSplit x={716} y={659} parts={[[T`(\text{half})^2 = 25 -`, t(5, 'used')]]} />
      <Chip x={1170} y={660} start={t(5, 'eight')} color={RED} soft><span>8 ✗</span></Chip>
      <Chip x={1380} y={646} start={t(5, 'thirty-four')} color={OK} soft><Tex tex={T`\dfrac{34}{4}`} size={48} color={OK} /><span>✓</span></Chip>
    </>
  );
};
const rc = (s: string) => <span style={{ color: RED, fontWeight: 900, fontSize: 56 }}>{s}</span>;
const gcv = (s: string) => <span style={{ color: OK, fontWeight: 900, fontSize: 56 }}>{s}</span>;

// ---------- variant ----------
const VCARD = (
  <>
    Same fold, new numbers: a disk of radius 4, <V>AP</V> = 1. The folded edge touches <Ov>AB</Ov> only at <V>P</V>. How long is the crease?
  </>
);
const VQ: React.FC<{ x: number; y: number; w: number }> = ({ x, y, w }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 700, lineHeight: 1.3, ...fadeUp(f, 0, 8) }}>{VCARD}</div>
  );
};
const VChord: React.FC<{ g: G; start: number; lab?: number }> = ({ g, start, lab = start }) => {
  const a: Pt = [393.0, 442.0], b: Pt = [806.6, 369.1];
  return (
    <>
      <Ln a={a} b={b} start={start} color={GRN} w={8} dash="18 12" />
      <Tx x={lerp(a, b, 0.5)[0]} y={lerp(a, b, 0.5)[1] - 36} start={lab} color={GRN}>crease ?</Tx>
      <Dt p={g.P} start={start} color={VIO} r={13} />
    </>
  );
};
const Variant: SceneComponent = ({ scene }) => {
  const g = GV_OFF;
  return (
    <>
      <Fig g={g} flap={0} tf={place(560, 500, 0.9)} scale={0.9}>
        <Ln a={g.O} b={g.B} start={wf(scene, 0, 'radius')} color={AMB} w={9} />
        <Tx x={(g.O[0] + g.B[0]) / 2} y={g.O[1] - 22} start={wf(scene, 0, 'four')} color={AMB}>4</Tx>
        <Ln a={g.A} b={g.P} start={wf(scene, 0, 'a p')} color={BLU} w={9} />
        <Tx x={(g.A[0] + g.P[0]) / 2} y={g.A[1] + 62} start={wf(scene, 0, 'is one', 1)} color={BLU}>1</Tx>
        <VChord g={g} start={wf(scene, 1, 'touches')} lab={wf(scene, 1, 'crease')} />
      </Fig>
      <VQ x={RX} y={170} w={880} />
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => {
  const g = GV_OFF;
  return (
    <>
      <Fig g={g} flap={0} tf={place(250, 430, 0.6)} scale={0.6}>
        <Ln a={g.O} b={g.B} start={0} color={AMB} w={9} />
        <Tx x={(g.O[0] + g.B[0]) / 2} y={g.O[1] - 22} color={AMB}>4</Tx>
        <Ln a={g.A} b={g.P} start={0} color={BLU} w={9} />
        <Tx x={(g.A[0] + g.P[0]) / 2} y={g.A[1] + 66} color={BLU}>1</Tx>
        <VChord g={g} start={0} />
      </Fig>
      <VQ x={470} y={130} w={920} />
      <Countdown scene={scene} seconds={5} x={1650} y={520} tick={TICK} />
    </>
  );
};

const VarAnswer: SceneComponent = ({ scene }) => {
  const g = GV_ON;
  const f = useCurrentFrame();
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4);
  const end = lineEnd(scene, 4);
  const thirty = w(4, 'thirty-nine');
  return (
    <>
      <Fig g={g} mirror={1} opacity={ease(f, 0, 15)} flap={0.4}>
        <Ln a={g.A} b={g.P} start={w(0, 'one')} end={w(0, 'three')} color={BLU} w={9} />
        <Ln a={g.P} b={g.O} start={w(0, 'o p is')} color={AMB} w={10} />
        <Tx x={lerp(g.P, g.O, 0.5)[0]} y={g.P[1] + 62} start={w(0, 'three')} color={AMB}>3</Tx>
        <Ln a={g.P} b={g.Op} start={w(0, 'sits')} color={VIO} w={9} />
        <Dt p={g.Op} start={w(0, 'o prime')} color={VIO} r={13} />
        <Pl x={g.Op[0] + 24} y={g.Op[1] - 14} start={w(0, 'o prime')} color={VIO} anchor="start">O′</Pl>
        <Tx x={g.P[0] - 26} y={lerp(g.P, g.Op, 0.5)[1] + 16} start={w(0, 'four above')} color={VIO} anchor="end">4</Tx>
        <RA v={g.P} u1={g.Op} u2={g.O} start={w(0, 'above')} />
        <Ln a={g.O} b={g.Op} start={w(1, 'o o prime')} color={INK} w={7} />
        <Tx x={lerp(g.O, g.Op, 0.5)[0] + 52} y={lerp(g.O, g.Op, 0.5)[1] + 20} start={w(1, 'is five')} color={INK}>5</Tx>
        <Fill pts={[g.O, g.X, g.Op, g.Y]} start={L3} color="rgba(123,97,255,0.2)" />
        <Ln a={g.X} b={g.Y} start={L3 + 10} color={GRN} w={10} glow={thirty} />
        <Dt p={g.X} start={L3} color={GRN} r={11} />
        <Dt p={g.Y} start={L3} color={GRN} r={11} />
      </Fig>
      <Win from={0} to={L3}>
        <EqSplit x={RX} y={200} parts={[[T`OP =`, w(0, 'o p is')], [T`4 - 1 =`, w(0, 'four')], [T`3`, w(0, 'three')]]} />
        <EqSplit x={RX + 0} y={330} end={L3} parts={[[T`(OO')^2 =`, w(1, 'squared')], [T`9`, w(1, 'nine')], [T`+ 16`, w(1, 'sixteen')]]} />
        <EqSplit x={RX} y={420} parts={[[T`= 25`, w(1, 'twenty-five')]]} />
        <EqSplit x={RX} y={510} parts={[[T`OO' = 5`, w(1, 'is', 1)]]} />
      </Win>
      <EqSplit x={RX} y={170} parts={[[T`\text{crease}^2 =`, w(2, 'crease squared')], [T`4 \times 4^2`, w(2, 'times')], [T`- 25`, w(2, 'minus')]]} />
      <EqSplit x={RX} y={255} parts={[[T`= 4 \times 16 - 25`, w(2, 'sixteen')]]} />
      <EqSplit x={RX} y={340} parts={[[T`= 64`, w(3, 'sixty-four')], [T`- 25`, w(3, 'twenty-five')]]} />
      <Eq x={RX} y={450} start={w(3, 'crease is')} end={thirty} tex={T`\text{crease} = \sqrt{\,?\,}`} pulse />
      <EqSplit x={RX} y={450} parts={[[T`\text{crease} =`, thirty], [T`\sqrt{39}`, thirty + 2]]} lastColor={OK} size={64} />
      <Confetti x={1500} y={640} start={end} seed={9} />
      <Badge x={1640} y={660} tex={T`\sqrt{39}`} start={end} />
      <Chime start={end} />
      <div style={{ position: 'absolute', left: 0, top: 0, width: 0, height: 0 }}>{L2 + L4 + L5 > 0 ? null : null}</div>
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const g = G_ON;
  const f = useCurrentFrame();
  const t1 = wf(scene, 0, 'same-size');
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4);
  const circ = 2 * Math.PI * 300;
  const trace = ease(f, wf(scene, 0, 'a mirror'), 90);
  return (
    <>
      <Fig g={g} mirror={0}>
        {f >= 0 && (
          <circle cx={g.Op[0]} cy={g.Op[1]} r={300} fill="none" stroke={VIO} strokeWidth={6} strokeDasharray={circ} strokeDashoffset={circ * (1 - trace)} transform={`rotate(-90 ${g.Op[0]} ${g.Op[1]})`} opacity={0.8} />
        )}
        <Dt p={g.Op} start={L2} color={VIO} r={13} />
        <Pl x={g.Op[0] + 24} y={g.Op[1] - 14} start={L2} color={VIO} anchor="start">O′</Pl>
        <Ln a={g.O} b={g.Op} start={L3} color={INK} w={6} />
        <Ln a={g.X} b={g.Y} start={L3} color={GRN} w={10} glow={L3 + 10} />
        <RA v={g.M} u1={g.O} u2={g.Y} start={L3 + 14} />
        <Tk a={g.O} b={g.M} start={L3 + 24} />
        <Tk a={g.M} b={g.Op} start={L3 + 24} />
      </Fig>
      <Win from={0} to={L3}>
        <Card x={RX} y={250} w={880} h={200} start={0} color={VIO} />
        <Label x={RX + 36} y={275} w={810} start={t1 - 40} size={52} weight={800}>A fold is a mirror: the folded edge lies on a same-size circle.</Label>
      </Win>
      <Win from={L3} to={INF}>
        <Card x={RX} y={250} w={880} h={200} start={L3} color={GRN} />
        <Label x={RX + 36} y={275} w={810} start={L3} size={52} weight={800}>crease = perpendicular bisector of <V>OO′</V></Label>
      </Win>
      <SignOff start={L5 + 3} text="Keep folding, and keep an eye out for mirrors!" />
      <div style={{ display: 'none' }}>{L4}</div>
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-mirror': SolMirror,
  'sol1-center': SolCenter,
  'sol1-crease': SolCrease,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the off-scale folded disk touching AB at P, an arrow to P, a "?" by the crease.
export const Thumb: React.FC = () => {
  const g = G_OFF;
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Meets', 'Only', <span key="u" style={{ color: RED }}>Here?</span>]}>
      <div style={{ position: 'relative', width: 660, height: 640 }}>
        <Fig g={g} w={660} h={640} view="300 200 640 640" crease={1}>
          <circle cx={g.P[0]} cy={g.P[1]} r={20} fill={RED} stroke="#fff" strokeWidth={5} />
          <line x1={g.P[0] + 120} y1={g.P[1] + 150} x2={g.P[0] + 26} y2={g.P[1] + 34} stroke={RED} strokeWidth={16} strokeLinecap="round" />
          <polygon points={`${g.P[0] + 14},${g.P[1] + 18} ${g.P[0] + 78},${g.P[1] + 34} ${g.P[0] + 30},${g.P[1] + 82}`} fill={RED} />
          <text x={g.M[0] + g.sn[0] * 62} y={g.M[1] + g.sn[1] * 62 + 30} fontSize={110} fontWeight={900} fill={GRN} textAnchor="middle" stroke="#f6f7fb" strokeWidth={10} paintOrder="stroke">?</text>
        </Fig>
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
