import { createContext, useContext } from 'react';
import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-fold-d-onto-midpoint';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const CREAM = '#fff8e8';

/** Frame (scene-relative) where a phrase of line i is spoken, estimated from its place in the text (no word timings for this video). */
const cu = (s: Scene, i: number, phrase: string, nth = 0, off = 0) => {
  const t = s.lines[i].text.toLowerCase();
  const p = phrase.toLowerCase();
  let idx = -1;
  for (let k = 0; k <= nth; k++) {
    idx = t.indexOf(p, idx + 1);
    if (idx < 0) throw new Error(`phrase "${phrase}" (#${nth}) not in line ${i} of ${s.id}`);
  }
  return s.lines[i].from + Math.round(s.lines[i].frames * (0.04 + 0.86 * (idx / t.length))) + off;
};
/** Frame near the end of line i (answer chimes). */
const lineEnd = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames - 4;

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
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: Math.max(48, size * 0.78), fontWeight: 800, color: C.ink }}>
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


const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string }> = ({ x, y, w, h, start, end = INF, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};

/** A group that fades in at `from` and out at `to`. */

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

const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: ease(f, from, 10) * (1 - ease(f, to - 8, 8)) }}>{children}</div>;
};

// ======================= geometry =======================
// main: side 16, E (8,0), px = (220 + 38x, 780 - 38y); variant: side 25, E (5,0), px = (220 + 24x, 780 - 24y). y up in units.
type P2 = [number, number];
type Cfg = { s: number; k: number; e: number; F0: P2; Q0: P2; Fp: P2; Qp: P2 };
const MAIN: Cfg = { s: 16, k: 38, e: 8, F0: [0, 6], Q0: [16, 14], Fp: [0, 4.6], Qp: [16, 13.2] };
const VAR: Cfg = { s: 25, k: 24, e: 5, F0: [0, 12], Q0: [25, 17], Fp: [0, 9.5], Qp: [25, 14.5] };
const lerp2 = (a: P2, b: P2, t: number): P2 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

type G = { cfg: Cfg; U: (p: P2) => P2; F: P2; Q: P2; F0: P2; Q0: P2; E: P2; Cp: P2; foot: (P: P2) => P2 };
const Ctx = createContext<{ v: 'main' | 'var'; m0: number }>({ v: 'main', m0: INF });
const useG = (): G => {
  const f = useCurrentFrame();
  const { v, m0 } = useContext(Ctx);
  const cfg = v === 'main' ? MAIN : VAR;
  const U = (p: P2): P2 => [220 + cfg.k * p[0], 780 - cfg.k * p[1]];
  const m = ease(f, m0, 18);
  const F0 = U(cfg.F0), Q0 = U(cfg.Q0);
  const dx = Q0[0] - F0[0], dy = Q0[1] - F0[1], L2 = dx * dx + dy * dy;
  const foot = (P: P2): P2 => {
    const t = ((P[0] - F0[0]) * dx + (P[1] - F0[1]) * dy) / L2;
    return [F0[0] + t * dx, F0[1] + t * dy];
  };
  const Cu = U([cfg.s, cfg.s]);
  const ft = foot(Cu);
  return { cfg, U, F: U(lerp2(cfg.Fp, cfg.F0, m)), Q: U(lerp2(cfg.Qp, cfg.Q0, m)), F0, Q0, E: U([cfg.e, 0]), Cp: [2 * ft[0] - Cu[0], 2 * ft[1] - Cu[1]], foot };
};

type PF = (g: G) => P2;
const fixU = (p: P2): PF => (g) => g.U(p);
const fixPx = (x: number, y: number): PF => () => [x, y];
const pA: PF = (g) => g.U([0, 0]);
const pB: PF = (g) => g.U([g.cfg.s, 0]);
const pC: PF = (g) => g.U([g.cfg.s, g.cfg.s]);
const pD: PF = (g) => g.U([0, g.cfg.s]);
const pE: PF = (g) => g.E;
const pF: PF = (g) => g.F;
const pQ: PF = (g) => g.Q;
const pCp: PF = (g) => g.Cp;
const mid = (a: PF, b: PF, t = 0.5): PF => (g) => lerp2(a(g), b(g), t);

const Fig: React.FC<{ v?: 'main' | 'var'; m0?: number; children?: React.ReactNode }> = ({ v = 'main', m0 = INF, children }) => (
  <Ctx.Provider value={{ v, m0 }}>
    <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080 }}>{children}</div>
  </Ctx.Provider>
);
const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }}>
    {children}
  </svg>
);
const mixc = (a: [number, number, number], b: [number, number, number], t: number) => `rgb(${a.map((x, i) => Math.round(x + (b[i] - x) * t)).join(',')})`;

/** The sheet. `fold` = frame D starts flipping onto E (INF = unfolded, -1000 = already folded); `glow` = frame the crease lights up. */
const Paper: React.FC<{ fold?: number; dur?: number; glow?: number }> = ({ fold = -1000, dur = 40, glow = INF }) => {
  const f = useCurrentFrame();
  const g = useG();
  const p = ease(f, fold, dur);
  const { F, Q } = g;
  const flip = (P: P2): P2 => {
    const ft = g.foot(P);
    const k = Math.cos(Math.PI * p);
    return [ft[0] + (P[0] - ft[0]) * k, ft[1] + (P[1] - ft[1]) * k];
  };
  const Dm = flip(g.U([0, g.cfg.s]));
  const Cm = flip(g.U([g.cfg.s, g.cfg.s]));
  const pl = (pts: P2[]) => pts.map((a) => a.join(',')).join(' ');
  const A = pA(g), B = pB(g), C0 = pC(g), D0 = pD(g);
  const b = Math.min(1, Math.max(0, (p - 0.4) / 0.2));
  const folded = p > 0.01;
  return (
    <Svg>
      <polygon points={pl([A, B, Q, F])} fill={CREAM} />
      <polygon points={pl([F, D0, C0, Q])} fill={CREAM} fillOpacity={folded ? 0 : 1} />
      {!folded && <polygon points={pl([A, B, C0, D0])} fill="none" stroke="#333" strokeWidth={5} strokeLinejoin="round" />}
      {folded && <polygon points={pl([A, B, Q, F])} fill="none" stroke="#333" strokeWidth={5} strokeLinejoin="round" />}
      {folded && <polygon points={pl([F, D0, C0, Q])} fill="none" stroke="#9aa3b8" strokeWidth={3} strokeDasharray="12 10" opacity={0.8 * ease(f, fold + dur * 0.5, 14)} />}
      {folded && <polygon points={pl([F, Dm, Cm, Q])} fill={mixc([255, 248, 232], [236, 232, 255], b)} stroke={b > 0.5 ? VIO : '#333'} strokeWidth={5} strokeLinejoin="round" />}
      {folded && <line x1={F[0]} y1={F[1]} x2={Q[0]} y2={Q[1]} stroke={VIO} strokeWidth={4} strokeDasharray="16 10" opacity={0.35 + 0.65 * p} />}
      {f >= glow && <line x1={F[0]} y1={F[1]} x2={Q[0]} y2={Q[1]} stroke={VIO} strokeWidth={14} strokeLinecap="round" opacity={0.45 * ease(f, glow, 14)} />}
    </Svg>
  );
};

const Sg: React.FC<{ a: PF; b: PF; start?: number; end?: number; color?: string; w?: number; dash?: string; ticks?: number; dur?: number; op?: number }> = ({
  a, b, start = -100, end = INF, color = VIO, w = 6, dash, ticks = 0, dur = 14, op = 1,
}) => {
  const f = useCurrentFrame();
  const g = useG();
  if (f < start || f >= end) return null;
  const A = a(g), B = b(g);
  const p = ease(f, start, dur);
  const X: P2 = [A[0] + (B[0] - A[0]) * p, A[1] + (B[1] - A[1]) * p];
  const L = Math.hypot(B[0] - A[0], B[1] - A[1]) || 1;
  const u: P2 = [(B[0] - A[0]) / L, (B[1] - A[1]) / L];
  const n: P2 = [-u[1], u[0]];
  const o = op * ease(f, start, 6) * (1 - ease(f, end - 7, 7));
  const md: P2 = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2];
  return (
    <Svg>
      <g opacity={o}>
        <line x1={A[0]} y1={A[1]} x2={X[0]} y2={X[1]} stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash} />
        {p > 0.7 &&
          ticks > 0 &&
          Array.from({ length: ticks }, (_, k) => {
            const off = (k - (ticks - 1) / 2) * 16;
            const cx = md[0] + u[0] * off, cy = md[1] + u[1] * off;
            return <line key={k} x1={cx + n[0] * 17} y1={cy + n[1] * 17} x2={cx - n[0] * 17} y2={cy - n[1] * 17} stroke={color} strokeWidth={6} strokeLinecap="round" />;
          })}
      </g>
    </Svg>
  );
};

/** FD swinging about F onto FE: the segment from F whose far end rotates from D to E. */
const Swing: React.FC<{ start: number; dur?: number; color?: string }> = ({ start, dur = 40, color = AMB }) => {
  const f = useCurrentFrame();
  const g = useG();
  if (f < start) return null;
  const F = g.F, D = pD(g), E = g.E;
  const a0 = Math.atan2(D[1] - F[1], D[0] - F[0]);
  let a1 = Math.atan2(E[1] - F[1], E[0] - F[0]);
  while (a1 > a0) a1 -= 2 * Math.PI;
  const L = Math.hypot(D[0] - F[0], D[1] - F[1]);
  const a = a0 + (a1 - a0) * ease(f, start, dur);
  return (
    <Svg>
      <line x1={F[0]} y1={F[1]} x2={F[0] + L * Math.cos(a)} y2={F[1] + L * Math.sin(a)} stroke={color} strokeWidth={12} strokeLinecap="round" opacity={0.9 * ease(f, start, 6)} />
    </Svg>
  );
};

const Poly: React.FC<{ pts: PF[]; fill?: string; fo?: number; stroke?: string; sw?: number; dash?: string; start?: number; end?: number }> = ({
  pts, fill = 'none', fo = 0.25, stroke = 'none', sw = 5, dash, start = -100, end = INF,
}) => {
  const f = useCurrentFrame();
  const g = useG();
  if (f < start || f >= end) return null;
  const o = ease(f, start, 10) * (1 - ease(f, end - 7, 7));
  return (
    <Svg>
      <polygon points={pts.map((pf) => pf(g).join(',')).join(' ')} fill={fill} fillOpacity={fo} stroke={stroke} strokeWidth={sw} strokeDasharray={dash} strokeLinejoin="round" opacity={o} />
    </Svg>
  );
};

const Dt: React.FC<{ at: PF; start?: number; end?: number; color?: string; r?: number; hollow?: boolean }> = ({ at: pf, start = -100, end = INF, color = VIO, r = 11, hollow }) => {
  const f = useCurrentFrame();
  const g = useG();
  if (f < start || f >= end) return null;
  const [x, y] = pf(g);
  return (
    <Svg>
      <circle cx={x} cy={y} r={r * Math.min(1, pop(f, start))} fill={hollow ? 'none' : color} stroke={hollow ? color : '#fff'} strokeWidth={hollow ? 4 : 3} strokeDasharray={hollow ? '6 6' : undefined} opacity={1 - ease(f, end - 7, 7)} />
    </Svg>
  );
};

const unit = (a: P2, b: P2): P2 => {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  return [(b[0] - a[0]) / L, (b[1] - a[1]) / L];
};
const RA: React.FC<{ v: PF; a: PF; b: PF; size?: number; color?: string; start?: number; end?: number }> = ({ v, a, b, size = 34, color = VIO, start = -100, end = INF }) => {
  const f = useCurrentFrame();
  const g = useG();
  if (f < start || f >= end) return null;
  const V0 = v(g);
  const u1 = unit(V0, a(g)), u2 = unit(V0, b(g));
  const pts = [[V0[0] + u1[0] * size, V0[1] + u1[1] * size], [V0[0] + (u1[0] + u2[0]) * size, V0[1] + (u1[1] + u2[1]) * size], [V0[0] + u2[0] * size, V0[1] + u2[1] * size]];
  return (
    <Svg>
      <polyline points={pts.map((a2) => a2.join(',')).join(' ')} fill="none" stroke={color} strokeWidth={6} strokeLinejoin="miter" opacity={ease(f, start, 8) * (1 - ease(f, end - 7, 7))} />
    </Svg>
  );
};

/** A label on the figure (>= 48 px, white halo so it reads over paper edges). */
const Lbl: React.FC<{ at: PF; dx?: number; dy?: number; start?: number; end?: number; size?: number; color?: string; tex?: string; children?: React.ReactNode }> = ({
  at: pf, dx = 0, dy = 0, start = -100, end = INF, size = 52, color = C.ink, tex, children,
}) => {
  const f = useCurrentFrame();
  const g = useG();
  if (f < start || f >= end) return null;
  const [x, y] = pf(g);
  return (
    <div style={{ position: 'absolute', left: x + dx, top: y + dy, transform: 'translate(-50%, -50%)', fontSize: size, fontWeight: 900, color, whiteSpace: 'nowrap', lineHeight: 1, textShadow: '0 0 6px #fff, 0 0 6px #fff, 0 0 10px #fff', opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      {tex ? <Tex tex={tex} size={size} color={color} /> : children}
    </div>
  );
};
const It: React.FC<{ children: React.ReactNode }> = ({ children }) => <span style={{ fontStyle: 'italic' }}>{children}</span>;

type LabOpts = { A?: number; B?: number; C?: number; D?: number; E?: number; F?: number; end?: number };
const Labels: React.FC<LabOpts> = ({ A, B, C: Cc, D, E, F, end = INF }) => {
  const ll = (st: number | undefined, pf: PF, dx: number, dy: number, t: string) =>
    st === undefined ? null : (
      <Lbl at={pf} dx={dx} dy={dy} start={st} end={end}>
        {t}
      </Lbl>
    );
  return (
    <>
      {ll(A, pA, -40, 40, 'A')}
      {ll(B, pB, 40, 40, 'B')}
      {ll(Cc, pC, 40, -30, 'C')}
      {ll(D, pD, -40, -30, 'D')}
      {ll(E, pE, 0, 48, 'E')}
      {ll(F, pF, -46, 0, 'F')}
    </>
  );
};

// ---------- question card and the five value chips (no letters: A-E are points of the figure) ----------
const QCard: React.FC<{ x: number; y: number; w: number; sz?: number; start?: number }> = ({ x, y, w, sz = 48, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 32px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.28, ...fadeUp(f, start, 8) }}>
      <span style={{ display: 'inline-block', background: C.violet, color: '#fff', borderRadius: 999, padding: '0 22px', fontSize: 48, fontWeight: 800, marginRight: 14 }}>AMC 8-style</span>
      Square ABCD has side 16, and E is the midpoint of side AB. The square is folded along a straight line so that corner D lands on E. The fold line crosses side AD at F. What is AF?
    </div>
  );
};
const CH = ['4', '6', '8', '10', '12'];
const ChoiceRow: React.FC<{ x: number; y: number; starts?: number[]; greenAt?: number; size?: number; gap?: number; pad?: number }> = ({ x, y, starts, greenAt = INF, size = 52, gap = 14, pad = 26 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap }}>
      {CH.map((c, i) => {
        const st = starts ? starts[i] : 0;
        if (f < st) return <div key={i} style={{ width: 0 }} />;
        const green = i === 1 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ whiteSpace: 'nowrap', background: green ? OK : C.card, color: green ? '#fff' : C.ink, borderRadius: 18, padding: `8px ${pad}px`, fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', ...fadeUp(f, st, 8), transform: `scale(${Math.min(1.25, gp * pop(f, st))})` }}>
            {c}
            {green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

const RX = 1000;
const SC = {};
void SC;

const Strike: React.FC<{ x: number; y: number; w: number; start: number }> = ({ x, y, w, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-2deg)', transformOrigin: '0 50%' }} />;
};

const TrapCard: React.FC<{ x: number; y: number; w: number; h: number; start: number; l1: string; l2?: string }> = ({ x, y, w, h, start, l1, l2 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 30, padding: '10px 26px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) }}>
      <div style={{ fontSize: 54, fontWeight: 900, color: RED, lineHeight: 1.15 }}>{l1}</div>
      {l2 && <div style={{ fontSize: 48, fontWeight: 700, lineHeight: 1.15 }}>{l2}</div>}
    </div>
  );
};

/** Two lengths in a row: AF (green) then FE (violet), 38 px per unit, optionally with their values. */
const Bar: React.FC<{ x: number; y: number; start: number; a: number; b: number; la: string; lb: string; swap?: boolean }> = ({ x, y, start, a, b, la, lb }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const p = ease(f, start, 22);
  const seg = (xx: number, w: number, col: string, t: string) => (
    <div style={{ position: 'absolute', left: xx, top: y, width: w * p, height: 64, boxSizing: 'border-box', background: col, borderRadius: 14, color: '#fff', fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap', overflow: 'hidden' }}>
      {p > 0.9 ? t : ''}
    </div>
  );
  return (
    <>
      {seg(x, a * 38, GRN, la)}
      {seg(x + a * 38 + 4, b * 38, VIO, lb)}
    </>
  );
};

/** Under the FE bar: a dashed AF-sized piece, then the red leftover (the gap of 4). */
const Gap: React.FC<{ x: number; y: number; start: number }> = ({ x, y, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const o = ease(f, start, 12);
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: o }}>
      <div style={{ position: 'absolute', left: 0, top: 0, width: 228, height: 52, boxSizing: 'border-box', border: `4px dashed ${GRN}`, borderRadius: 12 }} />
      <div style={{ position: 'absolute', left: 232, top: 0, width: 148, height: 52, background: RED, borderRadius: 12, color: '#fff', fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>4</div>
    </div>
  );
};

// ======================= scenes =======================
const EX = -100;
const FXL: PF = fixPx(175, 666); // label slot left of AF
const midAF = mid(pA, pF);
const midFE = mid(pF, pE);
const midFD = mid(pF, pD);
const SIDE16: PF = fixPx(524, 134);
const AE8: PF = fixPx(372, 728);

const Intro: SceneComponent = ({ scene }) => (
  <Fig m0={INF}>
    <Paper fold={cu(scene, 0, 'lands') - 6} dur={40} glow={cu(scene, 0, 'crease')} />
    <Sg a={pA} b={pE} start={4} color={VIO} w={6} ticks={1} />
    <Sg a={pE} b={pB} start={14} color={VIO} w={6} ticks={1} />
    <Dt at={pE} start={4} />
    <Lbl at={pF} dx={-50} start={cu(scene, 0, 'cross')} color={RED} size={96}>
      ?
    </Lbl>
  </Fig>
);

const Question: SceneComponent = ({ scene }) => {
  const abcd = cu(scene, 1, 'a b c d');
  const fold = at(scene, 2) + 10;
  const ch = ['four', 'six', 'eight', 'ten', 'twelve'].map((w, i) => cu(scene, 4, w, 0, 0) - 2 * i);
  return (
    <>
      <Fig m0={INF}>
        <Paper fold={fold} dur={40} />
        <Labels A={abcd} B={abcd + 10} C={abcd + 20} D={abcd + 30} E={cu(scene, 1, 'e is')} F={cu(scene, 3, 'at f')} />
        <Lbl at={SIDE16} start={cu(scene, 1, 'sixteen')}>
          16
        </Lbl>
        <Sg a={pA} b={pE} start={cu(scene, 1, 'midpoint')} color={VIO} w={6} ticks={1} />
        <Sg a={pE} b={pB} start={cu(scene, 1, 'midpoint') + 10} color={VIO} w={6} ticks={1} />
        <Dt at={pE} start={cu(scene, 1, 'midpoint')} />
        <Dt at={pF} start={cu(scene, 3, 'at f')} />
        <Sg a={pA} b={pF} start={cu(scene, 3, 'what is')} color={GRN} w={14} op={0.9} />
      </Fig>
      <QCard x={RX} y={100} w={880} start={at(scene, 1)} />
      <Chip x={RX} y={590} start={cu(scene, 3, 'what is')} color={GRN} size={72}>
        AF = ?
      </Chip>
      <ChoiceRow x={RX} y={730} starts={ch} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => (
  <>
    <Fig m0={INF}>
      <Paper />
      <Labels A={0} D={0} F={0} />
      <Dt at={pF} />
      <Sg a={pA} b={pF} start={cu(scene, 0, 'a f and')} color={GRN} w={14} op={0.9} />
      <Sg a={pF} b={pD} start={cu(scene, 0, 'f d.')} color={AMB} w={14} op={0.9} />
      <Sg a={pA} b={pF} start={at(scene, 1)} end={at(scene, 1) + 50} color={GRN} w={26} op={0.4} />
    </Fig>
    <Chip x={RX} y={150} start={0} color={GRN} size={72}>
      AF = ?
    </Chip>
    <Chip x={RX} y={290} start={cu(scene, 0, 'a f and')} color={GRN} soft size={56}>
      AF touches corner A
    </Chip>
    <Chip x={RX} y={400} start={cu(scene, 0, 'f d.')} color={AMB} soft size={56}>
      FD is the other piece
    </Chip>
    <Chip x={RX} y={540} start={cu(scene, 1, 'this picture')} color={RED} soft size={64}>
      not to scale
    </Chip>
  </>
);

const Pause1: SceneComponent = ({ scene }) => (
  <>
    <Fig m0={INF}>
      <Paper />
      <Labels A={0} B={0} C={0} D={0} E={0} F={0} />
      <Lbl at={SIDE16}>16</Lbl>
      <Sg a={pA} b={pE} color={VIO} w={6} ticks={1} />
      <Sg a={pE} b={pB} color={VIO} w={6} ticks={1} />
      <Sg a={pA} b={pF} color={GRN} w={14} op={0.9} />
    </Fig>
    <Chip x={RX} y={110} start={0} color={GRN} size={72}>
      AF = ?
    </Chip>
    <ChoiceRow x={RX} y={250} />
    <Chip x={RX} y={380} start={0} color={RED} soft size={56}>
      not to scale
    </Chip>
    <Countdown scene={scene} seconds={5} x={1640} y={600} tick={TICK} />
  </>
);

// ---------- solution 1 ----------
const SolMatch: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  return (
    <>
      <Fig m0={0}>
        <Paper fold={8} dur={40} />
        <Labels A={0} D={0} E={0} F={0} />
        <Dt at={pF} start={cu(scene, 0, 'f stays put')} />
        <Sg a={pF} b={pD} start={L2} color={AMB} w={8} op={0.55} dash="12 10" />
        <Swing start={cu(scene, 1, 'lands right')} dur={36} />
        <Sg a={pF} b={pE} start={cu(scene, 1, 'paper doesn')} color={VIO} w={12} ticks={1} />
        <Sg a={pF} b={pD} start={cu(scene, 1, 'paper doesn')} color={AMB} w={12} ticks={1} />
        <Lbl at={FXL} start={cu(scene, 2, 'x.')}>
          <It>x</It>
        </Lbl>
        <Lbl at={(g) => [midFD(g)[0] + 150, midFD(g)[1]]} start={cu(scene, 2, 'f d is')} color={AMB} tex={T`16 - x`} size={56} />
        <Lbl at={(g) => [midFE(g)[0] + 75, midFE(g)[1] - 85]} start={cu(scene, 2, 'so is f e')} color={VIO} tex={T`16 - x`} size={56} />
      </Fig>
      <Eq x={RX} y={150} start={cu(scene, 1, 'equally')} tex={T`FD = FE`} />
      <Eq x={RX} y={270} start={cu(scene, 2, 'call a f')} tex={T`AF = x`} />
      <Eq x={RX} y={380} start={cu(scene, 2, 'f d is')} tex={T`FD = 16 - x`} />
      <Eq x={RX} y={490} start={cu(scene, 2, 'so is f e')} tex={T`FE = 16 - x`} />
    </>
  );
};

const SolSolve: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const L8 = L(8);
  const six = L(7) + 2;
  const cancel = cu(scene, 4, 'cancel');
  const chimeAt = lineEnd(scene, 7);
  return (
    <>
      <Fig m0={EX}>
        <Paper />
        <Labels A={0} D={0} E={0} F={0} />
        <Poly pts={[pA, pE, pF]} fill={VIO} fo={0.18} start={L(1)} />
        <RA v={pA} a={pE} b={pF} start={cu(scene, 1, 'square corner')} />
        <Sg a={pF} b={pE} start={cu(scene, 1, 'longest side')} color={VIO} w={12} op={0.85} />
        <Lbl at={AE8} start={cu(scene, 0, 'which is eight')} color={GRN}>
          8
        </Lbl>
        <Lbl at={FXL} end={six}>
          <It>x</It>
        </Lbl>
        <Lbl at={FXL} start={six} color={OK} size={72}>
          6
        </Lbl>
        <Lbl at={(g) => [midFD(g)[0] + 150, midFD(g)[1]]} end={L8} color={AMB} tex={T`16 - x`} size={56} />
        <Lbl at={(g) => [midFE(g)[0] + 75, midFE(g)[1] - 85]} end={L8} color={VIO} tex={T`16 - x`} size={56} />
        <Lbl at={(g) => [midFD(g)[0] + 150, midFD(g)[1]]} start={cu(scene, 8, 'is ten')} color={AMB} size={64}>
          10
        </Lbl>
        <Lbl at={(g) => [midFE(g)[0] + 75, midFE(g)[1] - 85]} start={cu(scene, 8, 'is ten')} color={VIO} size={64}>
          10
        </Lbl>
      </Fig>
      <Win from={0} to={L8}>
        <EqSplit x={RX} y={120} parts={[[T`AE =`, cu(scene, 0, 'point e')], [T`16 \div 2`, cu(scene, 0, 'half of sixteen')], [T`= 8`, cu(scene, 0, 'which is eight')]]} />
        <EqSplit x={RX} y={205} parts={[[T`x^2`, cu(scene, 2, 'x squared')], [T`+ 8^2`, cu(scene, 2, 'plus eight')], [T`= (16 - x)^2`, cu(scene, 2, 'equals')]]} />
        <EqSplit x={RX} y={290} end={cancel} parts={[[T`x^2 + 8^2 =`, L(3)], [T`256`, cu(scene, 3, 'two hundred fifty-six')], [T`- 32x`, cu(scene, 3, 'thirty-two x')], [T`+ x^2`, cu(scene, 3, 'plus x squared')]]} />
        <Eq x={RX} y={290} start={cancel} tex={T`\cancel{x^2} + 8^2 = 256 - 32x + \cancel{x^2}`} />
        <Eq x={RX} y={375} start={cu(scene, 4, 'sixty-four')} tex={T`64 = 256 - 32x`} />
        <EqSplit x={RX} y={460} parts={[[T`32x`, cu(scene, 5, 'thirty-two x')], [T`= 256 - 64`, cu(scene, 5, 'two hundred fifty-six')], [T`= 192`, cu(scene, 5, 'which is one')]]} />
        <Eq x={RX} y={545} start={L(6)} tex={T`x = 192 \div 32`} />
        <EqSplit x={RX} y={630} size={96} parts={[[T`x = 6`, six]]} lastColor={OK} />
      </Win>
      <Win from={L8} to={1e9}>
        <EqSplit x={RX} y={150} parts={[[T`FE =`, cu(scene, 8, 'f e is')], [T`10`, cu(scene, 8, 'is ten')]]} />
        <EqSplit x={RX} y={250} parts={[[T`10^2 =`, cu(scene, 8, 'ten squared')], [T`100`, cu(scene, 8, 'one hundred')]]} />
        <EqSplit x={RX} y={350} parts={[[T`36 + 64`, cu(scene, 8, 'thirty-six')], [T`= 100`, cu(scene, 8, 'one hundred too')]]} lastColor={OK} />
      </Win>
      <ChoiceRow x={RX} y={790} starts={[six, six, six, six, six]} greenAt={six} />
      <Confetti x={1760} y={790} start={six} seed={16} />
      <Chime start={chimeAt} />
    </>
  );
};

const SolSums: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const L4 = L(4);
  const g1 = cu(scene, 0, 'add up');
  return (
    <>
      <Fig m0={EX}>
        <Paper />
        <Labels A={0} D={0} E={0} F={0} />
        <Sg a={pA} b={pF} start={cu(scene, 0, 'f e and a f')} color={GRN} w={14} op={0.9} />
        <Sg a={pF} b={pE} start={cu(scene, 0, 'f e equals')} color={VIO} w={14} op={0.9} />
        <Poly pts={[pA, pE, pF]} fill={VIO} fo={0.15} start={L(1)} />
        <RA v={pA} a={pE} b={pF} start={L(1)} />
        <Lbl at={AE8} start={cu(scene, 1, 'eight squared')} color={GRN}>
          8
        </Lbl>
        <Lbl at={FXL} start={cu(scene, 4, 'six', 1)} color={GRN} size={64} end={1e9}>
          6
        </Lbl>
        <Lbl at={(g) => [midFE(g)[0] + 75, midFE(g)[1] - 85]} start={cu(scene, 4, 'ten and')} color={VIO} size={64}>
          10
        </Lbl>
      </Fig>
      <Bar x={RX} y={140} start={g1} a={6} b={10} la="AF" lb="FE" />
      <Win from={cu(scene, 4, 'ten and')} to={1e9}>
        <Bar x={RX} y={140} start={0} a={6} b={10} la="AF = 6" lb="FE = 10" />
      </Win>
      <Label x={RX + 304} y={218} start={cu(scene, 0, 'sixteen')} size={52} color={C.ink}>
        16
      </Label>
      <Win from={0} to={L4}>
        <EqSplit x={RX} y={290} parts={[[T`FE + AF`, g1], [T`= 16`, cu(scene, 0, 'sixteen')]]} />
        <Win from={L(1)} to={cu(scene, 1, 'minus')}>
          <Eq x={RX} y={380} start={L(1)} tex={T`AF^2 + 8^2 = FE^2`} />
        </Win>
        <EqSplit x={RX} y={380} parts={[[T`FE^2 - AF^2`, cu(scene, 1, 'minus')], [T`= 8^2`, cu(scene, 1, 'eight squared')], [T`= 64`, cu(scene, 1, 'sixty-four')]]} />
        <Eq x={RX} y={470} start={cu(scene, 2, 'sum of')} tex={T`= (FE + AF)(FE - AF)`} />
        <EqSplit x={RX} y={560} parts={[[T`16 \times (FE - AF)`, cu(scene, 3, 'sixteen times')], [T`= 64`, cu(scene, 3, 'sixty-four')]]} />
        <Eq x={RX} y={650} start={cu(scene, 3, 'is four')} tex={T`FE - AF = 4`} />
      </Win>
      <Win from={L4} to={L(5)}>
        <EqSplit x={RX} y={290} parts={[[T`10 + 6`, cu(scene, 4, 'ten and')], [T`= 16`, cu(scene, 4, 'six', 1)]]} />
        <Eq x={RX} y={380} start={cu(scene, 4, 'ten and')} tex={T`10 - 6 = 4`} />
      </Win>
      <Win from={L(5)} to={1e9}>
        <EqSplit x={RX} y={290} size={88} parts={[[T`AF = 6`, L(5)]]} lastColor={OK} />
        <Card x={RX} y={460} w={860} h={250} start={cu(scene, 5, 'pick this way')} color={VIO} />
        <Label x={RX + 36} y={480} center={false} start={cu(scene, 5, 'pick this way')} size={56} weight={900} color={VIO}>
          When to use it
        </Label>
        <Label x={RX + 36} y={560} center={false} w={790} start={cu(scene, 5, 'when you know')} size={48} weight={800}>
          you know a sum and a difference of squares
        </Label>
      </Win>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const fdLbl: PF = (g) => [midFD(g)[0] + 150, midFD(g)[1]];
  const g12: PF = fixU([0, 12]);
  return (
    <>
      <Fig m0={EX}>
        <Paper />
        <Labels A={0} D={0} E={0} F={0} />
        {/* L0: 8 is AE; the ghost F at the middle of AD */}
        <Lbl at={AE8} start={cu(scene, 0, 'is a e')} color={RED}>
          8
        </Lbl>
        <Dt at={fixU([0, 8])} hollow color={RED} r={16} start={cu(scene, 0, 'tempting')} end={L(1)} />
        {/* L1: triangle AEF, FE and FD longer than 8 */}
        <Poly pts={[pA, pE, pF]} fill={VIO} fo={0.15} start={L(1)} end={L(3)} />
        <Sg a={pF} b={pE} start={cu(scene, 1, 'longest side')} end={L(3)} color={VIO} w={12} op={0.85} />
        <Sg a={pF} b={pD} start={cu(scene, 1, 'f d matches')} end={L(4)} color={AMB} w={12} op={0.85} />
        {/* L2 */}
        <Sg a={pA} b={pF} start={L(2)} end={L(3)} color={GRN} w={14} />
        {/* L3 */}
        <Sg a={pF} b={pD} start={L(3)} color={AMB} w={14} op={0.9} />
        <Lbl at={fdLbl} start={cu(scene, 3, 'ten')} color={AMB} size={64}>
          10
        </Lbl>
        {/* L4: F at 12 would leave 4 for FD */}
        <Dt at={g12} hollow color={RED} r={16} start={cu(scene, 4, 'twelve')} end={L(5)} />
        <Sg a={g12} b={pD} start={cu(scene, 4, 'only four')} end={L(5)} color={RED} w={14} op={0.9} />
        <Lbl at={fixPx(315, 232)} start={cu(scene, 4, 'only four')} end={L(5)} color={RED}>
          4
        </Lbl>
      </Fig>
      <Win from={0} to={L(3)}>
        <TrapCard x={RX} y={130} w={860} h={150} start={0} l1="8 is AE" l2="not where F sits" />
        <EqSplit x={RX} y={310} parts={[[T`FE > 8`, cu(scene, 1, 'more than eight')]]} lastColor={RED} />
        <EqSplit x={RX} y={400} parts={[[T`FD > 8`, cu(scene, 1, 'f d matches')]]} lastColor={RED} />
        <EqSplit x={RX} y={500} size={72} parts={[[T`AF < 8`, L(2)]]} lastColor={RED} />
      </Win>
      <Win from={L(3)} to={L(5)}>
        <TrapCard x={RX} y={130} w={860} h={150} start={0} l1="10 is FD" l2="the other piece of the side" />
        <TrapCard x={RX} y={330} w={860} h={320} start={cu(scene, 4, 'twelve')} l1="12 leaves 4 for FD" />
        <Eq x={RX + 40} y={440} start={cu(scene, 4, 'only four')} tex={T`16 - 12 = 4`} />
        <Strike x={RX + 30} y={475} w={420} start={cu(scene, 4, 'we just saw')} />
        <EqSplit x={RX + 40} y={535} parts={[[T`FD > 8`, cu(scene, 4, 'we just saw')]]} lastColor={RED} />
      </Win>
      <Win from={L(5)} to={1e9}>
        <Bar x={RX} y={170} start={0} a={6} b={10} la="AF = 6" lb="FE = 10" />
        <Eq x={RX} y={340} start={cu(scene, 5, 'how much longer')} tex={T`FE - AF = 4`} />
        <Gap x={RX + 232} y={250} start={cu(scene, 5, 'how much longer')} />
        <TrapCard x={RX} y={450} w={860} h={150} start={L(5)} l1="4 is only the difference" l2="not AF itself" />
      </Win>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1);
  return (
    <>
      <Fig v="var" m0={INF}>
        <Paper fold={L1 + 12} dur={40} />
        <Labels A={0} B={0} C={0} D={0} E={cu(scene, 0, 'e is')} F={cu(scene, 1, 'at f')} />
        <Lbl at={fixPx(520, 142)} start={cu(scene, 0, 'twenty-five')}>
          25
        </Lbl>
        <Sg a={pA} b={pE} start={cu(scene, 0, 'five away')} color={VIO} w={8} />
        <Lbl at={fixPx(280, 728)} start={cu(scene, 0, 'five away')} color={VIO}>
          5
        </Lbl>
        <Dt at={pE} start={cu(scene, 0, 'e is')} />
        <Dt at={pF} start={cu(scene, 1, 'at f')} />
        <Sg a={pA} b={pF} start={cu(scene, 1, 'what is')} color={GRN} w={14} op={0.9} />
      </Fig>
      <Label x={RX} y={120} center={false} start={0} size={88} weight={900} color={GRN}>
        Your turn!
      </Label>
      <Chip x={RX} y={270} start={cu(scene, 0, 'twenty-five')} color={VIO} soft size={52}>
        side 25
      </Chip>
      <Chip x={RX} y={380} start={cu(scene, 0, 'five away')} color={VIO} soft size={52}>
        AE = 5
      </Chip>
      <Chip x={RX} y={490} start={cu(scene, 1, 'fold corner')} color={AMB} soft size={52}>
        fold D onto E
      </Chip>
      <Chip x={RX + 340} y={636} start={cu(scene, 1, 'fold corner')} color={RED} soft size={44}>
        not to scale
      </Chip>
      <Chip x={RX} y={620} start={cu(scene, 1, 'what is')} color={GRN} size={72}>
        AF = ?
      </Chip>
    </>
  );
};

const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Fig v="var" m0={INF}>
      <Paper />
      <Labels A={0} B={0} C={0} D={0} E={0} F={0} />
      <Lbl at={fixPx(520, 142)}>25</Lbl>
      <Lbl at={fixPx(280, 728)} color={VIO}>
        5
      </Lbl>
      <Sg a={pA} b={pF} color={GRN} w={14} op={0.9} />
    </Fig>
    <Label x={RX} y={150} center={false} start={0} size={88} weight={900} color={GRN}>
      AF = ?
    </Label>
    <Chip x={RX} y={270} start={0} color={RED} soft size={44}>
      not to scale
    </Chip>
    <Countdown scene={scene} seconds={5} x={1500} y={600} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const L3 = L(3);
  const fe: PF = (g) => [midFE(g)[0] + 42, midFE(g)[1] - 40];
  return (
    <>
      <Fig v="var" m0={0}>
        <Paper />
        <Labels A={0} B={0} C={0} D={0} E={0} F={0} />
        <Lbl at={fixPx(520, 142)}>25</Lbl>
        <Lbl at={fixPx(280, 728)} color={VIO}>
          5
        </Lbl>
        <Sg a={pF} b={pE} start={0} end={L3} color={VIO} w={12} op={0.8} />
        <Sg a={pA} b={pF} start={0} end={L3} color={GRN} w={12} op={0.8} />
        <Lbl at={fe} start={cu(scene, 2, 'thirteen')} color={VIO} size={64}>
          13
        </Lbl>
        <Lbl at={fixPx(130, 636)} start={L3} color={OK} size={80}>
          12
        </Lbl>
        <Sg a={pA} b={pF} start={L3} color={OK} w={14} />
      </Fig>
      <EqSplit x={RX} y={120} parts={[[T`FE + AF`, L(0)], [T`= 25`, cu(scene, 0, 'make twenty-five')]]} />
      <EqSplit x={RX} y={215} parts={[[T`FE^2 - AF^2`, cu(scene, 0, 'their squares')], [T`= 5^2`, cu(scene, 0, 'five squared')], [T`= 25`, cu(scene, 0, 'also twenty-five')]]} />
      <Eq x={RX} y={320} start={L(1)} tex={T`25 \times (FE - AF) = 25`} />
      <Eq x={RX} y={415} start={cu(scene, 1, 'just one')} tex={T`FE - AF = 1`} />
      <Eq x={RX} y={510} start={cu(scene, 2, 'thirteen')} tex={T`FE = 13`} />
      <EqSplit x={RX} y={625} size={96} parts={[[T`AF = 12`, L3 + 2]]} lastColor={OK} />
      <Confetti x={1760} y={790} start={L3 + 2} seed={25} />
      <Chime start={lineEnd(scene, 3)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2);
  const pts: [P2, number][] = [[[0, 6], 1], [[8, 10], 2], [[16, 14], 3]];
  const t0 = cu(scene, 0, 'each crease point');
  return (
    <>
      <Fig m0={EX}>
        <Paper />
        <Labels A={0} D={0} E={0} F={0} />
        {pts.map(([p, n], i) => (
          <span key={i}>
            <Dt at={fixU(p)} start={t0 + 36 * i} end={L1} color={AMB} r={14} />
            <Sg a={fixU(p)} b={pD} start={t0 + 36 * i + 8} end={L1} color={AMB} w={6} dash="14 10" ticks={n} />
            <Sg a={fixU(p)} b={pE} start={t0 + 36 * i + 20} end={L1} color={AMB} w={6} dash="14 10" ticks={n} />
          </span>
        ))}
        <Poly pts={[pA, pE, pF]} fill={VIO} fo={0.2} start={L1} />
        <RA v={pA} a={pE} b={pF} start={cu(scene, 1, 'right triangle')} />
        <Sg a={pF} b={pD} start={L1 + 10} color={AMB} w={12} ticks={1} />
        <Sg a={pF} b={pE} start={L1 + 10} color={VIO} w={12} ticks={1} />
      </Fig>
      <Label x={RX} y={150} center={false} w={860} start={t0} end={L1} size={60} weight={900}>
        Every crease point is as far from D as from E
      </Label>
      <Chip x={RX} y={300} start={L1} end={L2} color={VIO} size={60}>
        one right triangle
      </Chip>
      <SignOff start={at(scene, 2, 0.1)} text="Bye for now!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-match': SolMatch,
  'sol1-solve': SolSolve,
  sol2: SolSums,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the folded square drawn OFF-scale, E ticked, "16", a red "?" on AF. No other lengths, no answer.
export const Thumb: React.FC = () => {
  const K = 32;
  const X = (p: P2): P2 => [90 + K * p[0], 600 - K * p[1]];
  const pl = (pts: P2[]) => pts.map((a) => X(a).join(',')).join(' ');
  const F = MAIN.Fp, Qq = MAIN.Qp, E: P2 = [8, 0], Cq: P2 = [17.6, 12.8];
  const tk = (x: number) => <line x1={X([x, 0])[0]} y1={X([x, 0])[1] - 18} x2={X([x, 0])[0]} y2={X([x, 0])[1] + 18} stroke={VIO} strokeWidth={7} strokeLinecap="round" />;
  const txt = (p: P2, t: string, size: number, fill: string) => (
    <text x={p[0]} y={p[1]} fontSize={size} fontWeight={900} fill={fill} textAnchor="middle" fontFamily="Nunito, sans-serif">
      {t}
    </text>
  );
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={["Where's", 'the', <span key="u" style={{ color: RED }}>Crease?</span>]}>
      <svg width={700} height={680} viewBox="0 0 700 680">
        <polygon points={pl([[0, 0], [16, 0], Qq, F])} fill={CREAM} stroke="#333" strokeWidth={6} strokeLinejoin="round" />
        <polygon points={pl([F, [0, 16], [16, 16], Qq])} fill="none" stroke="#9aa3b8" strokeWidth={4} strokeDasharray="12 10" />
        <polygon points={pl([F, E, Cq, Qq])} fill="#ece8ff" stroke={VIO} strokeWidth={6} strokeLinejoin="round" />
        <line x1={X(F)[0]} y1={X(F)[1]} x2={X(Qq)[0]} y2={X(Qq)[1]} stroke="#5b3fe0" strokeWidth={6} strokeDasharray="16 10" />
        {tk(4)}
        {tk(12)}
        {txt(X([8, -1.9]), '16', 64, C.ink)}
        {txt([45, X([0, F[1] / 2])[1] + 32], '?', 96, RED)}
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
void Audio;
void Sequence;
void Mark;
