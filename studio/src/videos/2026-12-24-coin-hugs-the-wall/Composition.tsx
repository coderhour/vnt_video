import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeTo, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage, type Pt } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Confetti } from '../../lib/ui';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-24-coin-hugs-the-wall';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const VIO = C.violet; // the disc and its centre path
const GRN = C.primary; // the track (covered)
const OK = C.green; // the answer
const RED = C.red; // traps
const AMB = C.amber; // untouched patches when named
const BLU = C.blue;
const TEAL = '#14b8a6';
const INK = C.ink;

// ---------- geometry: square side s, disc radius r, u px per unit, origin = bottom-left corner of the square ----------
type Fx = { ox: number; oy: number; u: number; s: number; r: number };
// IDLE: before the pause the coin is drawn OFF-scale (radius 1.5 of 10; variant 3 of 15), see verify.py
const MAIN: Fx = { ox: 180, oy: 700, u: 54, s: 10, r: 1 };
const IDLE: Fx = { ...MAIN, r: 1.5 };
const ZM: Fx = { ox: 220, oy: 720, u: 270, s: 10, r: 1 }; // zoomed on the bottom-left corner
const VIDLE: Fx = { ox: 180, oy: 700, u: 36, s: 15, r: 3 };
const VAR: Fx = { ...VIDLE, r: 2 };
const ZV: Fx = { ox: 220, oy: 720, u: 135, s: 15, r: 2 };
const INTRO: Fx = { ...IDLE, ox: 690 };

const gp = (F: Fx, x: number, y: number): Pt => [F.ox + F.u * x, F.oy - F.u * y];
const lerpFx = (a: Fx, b: Fx, t: number): Fx => ({ ...a, ox: a.ox + (b.ox - a.ox) * t, oy: a.oy + (b.oy - a.oy) * t, u: a.u + (b.u - a.u) * t });
const P = (p: Pt) => `${p[0].toFixed(2)} ${p[1].toFixed(2)}`;
const add = (p: Pt, d: Pt): Pt => [p[0] + d[0], p[1] + d[1]];
const poly = (q: Pt[]) => q.map(P).join(' ');
const pulse = (f: number, start: number, dur = 36) => Math.sin(Math.PI * Math.min(1, Math.max(0, (f - start) / dur)));
const lin = (f: number, a: number, b: number) => Math.min(1, Math.max(0, (f - a) / (b - a)));
const v = (f: number, from: number, to?: number, d = 10) => ease(f, from, d) * (to === undefined ? 1 : fadeTo(f, to, 0, 10));

const sweepOf = (A: Pt, B: Pt, Cc: Pt) => ((A[0] - Cc[0]) * (B[1] - Cc[1]) - (A[1] - Cc[1]) * (B[0] - Cc[0]) > 0 ? 1 : 0);

/** Corner k: 0 bottom-left, 1 bottom-right, 2 top-right, 3 top-left. P1/P2 = where the disc touches the two walls, C = its centre. */
const corner = (F: Fx, k: number) => {
  const ex = k === 1 || k === 2 ? 1 : 0;
  const ey = k >= 2 ? 1 : 0;
  const dx = ex ? -1 : 1;
  const dy = ey ? -1 : 1;
  const X = ex * F.s;
  const Y = ey * F.s;
  return { X, Y, dx, dy, P0: gp(F, X, Y), P1: gp(F, X + dx * F.r, Y), P2: gp(F, X, Y + dy * F.r), C: gp(F, X + dx * F.r, Y + dy * F.r) };
};
const gapD = (F: Fx, k: number) => {
  const c = corner(F, k);
  const R = F.r * F.u;
  return `M${P(c.P0)} L${P(c.P1)} A${R} ${R} 0 0 ${sweepOf(c.P1, c.P2, c.C)} ${P(c.P2)} Z`;
};
const quadD = (F: Fx, k: number) => {
  const c = corner(F, k);
  const R = F.r * F.u;
  return `M${P(c.C)} L${P(c.P1)} A${R} ${R} 0 0 ${sweepOf(c.P1, c.P2, c.C)} ${P(c.P2)} Z`;
};
const cornerSqD = (F: Fx, k: number) => {
  const c = corner(F, k);
  return `M${P(c.P0)} L${P(c.P1)} L${P(c.C)} L${P(c.P2)} Z`;
};
const roundD = (F: Fx) => {
  const { s, r } = F;
  const R = r * F.u;
  const p = (x: number, y: number) => P(gp(F, x, y));
  return `M${p(r, 0)} L${p(s - r, 0)} A${R} ${R} 0 0 0 ${p(s, r)} L${p(s, s - r)} A${R} ${R} 0 0 0 ${p(s - r, s)} L${p(r, s)} A${R} ${R} 0 0 0 ${p(0, s - r)} L${p(0, r)} A${R} ${R} 0 0 0 ${p(r, 0)} Z`;
};
const holeD = (F: Fx) => {
  const a = 2 * F.r;
  const b = F.s - 2 * F.r;
  return `M${P(gp(F, a, a))} L${P(gp(F, b, a))} L${P(gp(F, b, b))} L${P(gp(F, a, b))} Z`;
};

// the disc centre's loop: starts at the bottom middle, then right, up, left, down
const side = (F: Fx) => F.s - 2 * F.r;
const loopLen = (F: Fx) => 4 * side(F);
const loopW = (F: Fx): [number, number][] => {
  const { s, r } = F;
  return [[s / 2, r], [s - r, r], [s - r, s - r], [r, s - r], [r, r], [s / 2, r]];
};
const loopCum = (F: Fx) => {
  const l0 = F.s - F.r - F.s / 2;
  const sd = side(F);
  return [0, l0, l0 + sd, l0 + 2 * sd, l0 + 3 * sd, loopLen(F)];
};
const loopXY = (F: Fx, d: number): [number, number] => {
  const L = loopLen(F);
  const dd = ((d % L) + L) % L;
  const W = loopW(F);
  const cum = loopCum(F);
  for (let i = 0; i < 5; i++) {
    if (dd <= cum[i + 1] + 1e-9) {
      const t = (dd - cum[i]) / (cum[i + 1] - cum[i]);
      return [W[i][0] + (W[i + 1][0] - W[i][0]) * t, W[i][1] + (W[i + 1][1] - W[i][1]) * t];
    }
  }
  return W[0];
};
const loopPoly = (F: Fx, a: number, b: number): Pt[] => {
  const L = loopLen(F);
  const cum = loopCum(F);
  const mids: number[] = [];
  for (let n = -3; n <= 3; n++) for (let i = 1; i <= 4; i++) { const d = cum[i] + n * L; if (d > a + 1e-9 && d < b - 1e-9) mids.push(d); }
  mids.sort((x, y) => x - y);
  return [a, ...mids, b].map((d) => gp(F, ...loopXY(F, d)));
};

// ---------- SVG pieces ----------
const Lbl: React.FC<{ p: Pt; text: string; color?: string; size?: number; o?: number; anchor?: 'start' | 'middle' | 'end'; rot?: number }> = ({ p, text, color = INK, size = 52, o = 1, anchor = 'middle', rot = 0 }) =>
  o <= 0.01 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor={anchor} dominantBaseline="central" paintOrder="stroke" stroke={C.card} strokeWidth={10} strokeLinejoin="round" transform={rot ? `rotate(${rot} ${p[0]} ${p[1]})` : undefined}>
      {text}
    </text>
  );

/** A measuring line between two points with end ticks and a label. */
const Dim: React.FC<{ a: Pt; b: Pt; label: string; off?: Pt; o?: number; color?: string; size?: number; p?: number }> = ({ a, b, label, off = [0, 0], o = 1, color = INK, size = 50, p = 1 }) => {
  if (o <= 0.01) return null;
  const e: Pt = [a[0] + (b[0] - a[0]) * p, a[1] + (b[1] - a[1]) * p];
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const n = Math.hypot(dx, dy) || 1;
  const px = (-dy / n) * 12;
  const py = (dx / n) * 12;
  return (
    <g opacity={o} stroke={color} strokeWidth={5} strokeLinecap="round">
      <line x1={a[0]} y1={a[1]} x2={e[0]} y2={e[1]} />
      <line x1={a[0] - px} y1={a[1] - py} x2={a[0] + px} y2={a[1] + py} />
      <line x1={e[0] - px} y1={e[1] - py} x2={e[0] + px} y2={e[1] + py} />
      <Lbl p={add([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], off)} text={label} color={color} size={size} />
    </g>
  );
};

const Sq: React.FC<{ F: Fx; o?: number; fill?: boolean }> = ({ F, o = 1, fill = true }) => {
  const q = [gp(F, 0, 0), gp(F, F.s, 0), gp(F, F.s, F.s), gp(F, 0, F.s)];
  return <polygon points={poly(q)} fill={fill ? '#fff' : 'none'} stroke={INK} strokeWidth={7} strokeLinejoin="round" opacity={o} />;
};
const SqFill: React.FC<{ F: Fx }> = ({ F }) => <polygon points={poly([gp(F, 0, 0), gp(F, F.s, 0), gp(F, F.s, F.s), gp(F, 0, F.s)])} fill="#fff" />;
const SqLine: React.FC<{ F: Fx; o?: number }> = ({ F, o = 1 }) => <polygon points={poly([gp(F, 0, 0), gp(F, F.s, 0), gp(F, F.s, F.s), gp(F, 0, F.s)])} fill="none" stroke={INK} strokeWidth={7} strokeLinejoin="round" opacity={o} />;

/** Side labels, e.g. "6" under the bottom and left of the left side. */
const SideLabels: React.FC<{ F: Fx; text: string; o?: number }> = ({ F, text, o = 1 }) => (
  <>
    <Lbl p={add(gp(F, F.s / 2, 0), [0, 40])} text={text} o={o} />
    <Lbl p={add(gp(F, 0, F.s / 2), [-44, 0])} text={text} o={o} />
  </>
);

/** The covered track painted so far (stroke of width 2r along the centre's loop). */
const TrackSweep: React.FC<{ F: Fx; p: number; o?: number }> = ({ F, p, o = 1 }) => {
  if (p <= 0.001 || o <= 0.01) return null;
  const d = loopW(F).map((w, i) => `${i ? 'L' : 'M'}${P(gp(F, w[0], w[1]))}`).join(' ');
  return <path d={d} fill="none" stroke={GRN} strokeOpacity={0.3 * o} strokeWidth={2 * F.r * F.u} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={`${Math.min(1, p)} 2`} />;
};
/** The whole track as a shape: the rounded square, with the middle hole unless `hole` is false. */
const TrackShape: React.FC<{ F: Fx; o?: number; hole?: boolean; color?: string; outline?: number }> = ({ F, o = 1, hole = true, color = GRN, outline = 1 }) =>
  o <= 0.01 ? null : (
    <g opacity={o}>
      <path d={roundD(F) + (hole ? holeD(F) : '')} fill={color} fillOpacity={0.3} fillRule="evenodd" />
      {outline > 0 && <path d={roundD(F)} fill="none" stroke={color} strokeWidth={5} strokeOpacity={0.9 * outline} strokeLinejoin="round" />}
    </g>
  );

/** Untouched patches: the middle hole and the four corner gaps, white with a dashed outline; `glow` = amber pulse. */
const Patches: React.FC<{ F: Fx; o?: number; glow?: number; hole?: boolean; gaps?: boolean[] | boolean }> = ({ F, o = 1, glow = 0, hole = true, gaps = true }) => {
  if (o <= 0.01) return null;
  const gs = Array.isArray(gaps) ? gaps : [gaps, gaps, gaps, gaps];
  return (
    <g opacity={o}>
      {hole && (
        <>
          <path d={holeD(F)} fill="#fff" stroke={INK} strokeWidth={5} strokeDasharray="14 10" strokeLinejoin="round" />
          {glow > 0.01 && <path d={holeD(F)} fill={AMB} fillOpacity={0.6 * glow} stroke={AMB} strokeWidth={8 * glow} strokeLinejoin="round" />}
        </>
      )}
      {[0, 1, 2, 3].map((k) =>
        gs[k] ? (
          <g key={k}>
            <path d={gapD(F, k)} fill="#fff" stroke={INK} strokeWidth={4} strokeDasharray="8 6" strokeLinejoin="round" />
            {glow > 0.01 && <path d={gapD(F, k)} fill={AMB} fillOpacity={0.75 * glow} stroke={AMB} strokeWidth={9 * glow} strokeLinejoin="round" />}
          </g>
        ) : null,
      )}
    </g>
  );
};

/** The disc: soft violet, dark violet outline, centre dot. */
const Disc: React.FC<{ F: Fx; c: [number, number]; o?: number; ghost?: boolean; dot?: number; glow?: number }> = ({ F, c, o = 1, ghost = false, dot = 1, glow = 0 }) => {
  if (o <= 0.01) return null;
  const [x, y] = gp(F, c[0], c[1]);
  return (
    <g opacity={o}>
      {glow > 0.01 && <circle cx={x} cy={y} r={F.r * F.u + 14 * glow} fill="none" stroke={VIO} strokeWidth={6} opacity={0.45 * (1 - glow * 0.4)} />}
      <circle cx={x} cy={y} r={F.r * F.u} fill={ghost ? 'none' : 'rgba(123,97,255,0.2)'} stroke={VIO} strokeWidth={ghost ? 5 : 7} strokeDasharray={ghost ? '10 8' : undefined} opacity={ghost ? 0.7 : 1} />
      {!ghost && dot > 0.01 && <circle cx={x} cy={y} r={9} fill={VIO} opacity={dot} />}
    </g>
  );
};

/** Dashed violet loop of the centre, revealed on the loop-distance intervals `ivs`. */
const DashedLoop: React.FC<{ F: Fx; id: string; ivs: [number, number][]; o?: number }> = ({ F, id, ivs, o = 1 }) => {
  if (o <= 0.01 || ivs.every(([a, b]) => b - a < 0.01)) return null;
  const full = loopW(F).map((w) => gp(F, w[0], w[1]));
  return (
    <g opacity={o}>
      <mask id={id} maskUnits="userSpaceOnUse" x={0} y={0} width={1920} height={1080}>
        {ivs.map(([a, b], i) => b - a > 0.01 && <polyline key={i} points={poly(loopPoly(F, a, b))} fill="none" stroke="#fff" strokeWidth={30} strokeLinecap="round" strokeLinejoin="round" />)}
      </mask>
      <polyline points={poly(full)} fill="none" stroke={VIO} strokeWidth={7} strokeDasharray="18 13" strokeLinejoin="round" mask={`url(#${id})`} />
    </g>
  );
};

const Arrow: React.FC<{ a: Pt; b: Pt; color?: string; w?: number }> = ({ a, b, color = VIO, w = 10 }) => {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const n = Math.hypot(dx, dy);
  const ux = dx / n;
  const uy = dy / n;
  const h = 34;
  const base: Pt = [b[0] - ux * h, b[1] - uy * h];
  return (
    <g>
      <line x1={a[0]} y1={a[1]} x2={base[0]} y2={base[1]} stroke={color} strokeWidth={w} strokeLinecap="round" />
      <polygon points={poly([b, [base[0] - uy * 20, base[1] + ux * 20], [base[0] + uy * 20, base[1] - ux * 20]])} fill={color} />
    </g>
  );
};

const XS: React.FC<{ x: number; y: number; o?: number; s?: number }> = ({ x, y, o = 1, s = 28 }) =>
  o <= 0.01 ? null : (
    <g opacity={o} stroke={RED} strokeWidth={s * 0.36} strokeLinecap="round">
      <line x1={x - s} y1={y - s} x2={x + s} y2={y + s} />
      <line x1={x + s} y1={y - s} x2={x - s} y2={y + s} />
    </g>
  );

// ---------- HTML pieces (right panel) ----------
const RX = 820;

const Row: React.FC<{ x?: number; y: number; tex: string; start: number; size?: number; color?: string; end?: number; strike?: number }> = ({ x = RX, y, tex, start, size = 56, color, end, strike }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 12);
  const sp = strike === undefined ? 0 : ease(f, strike, 12);
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: p * (end !== undefined ? fadeTo(f, end, 0, 10) : 1), transform: `translateY(${(1 - p) * 16}px)` }}>
      <div style={{ position: 'relative', display: 'inline-block' }}>
        <Tex tex={tex} size={size} color={color} />
        {sp > 0 && <div style={{ position: 'absolute', left: -10, top: '50%', height: 9, marginTop: -4, borderRadius: 5, background: RED, width: `calc(${sp * 100}% + 20px)` }} />}
      </div>
    </div>
  );
};

const Chip: React.FC<{ x?: number; y: number; start: number; color?: string; size?: number; end?: number; solid?: boolean; children: React.ReactNode }> = ({ x = RX, y, start, color = INK, size = 48, end, solid = false, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: solid ? color : C.card, border: `5px solid ${color}`, color: solid ? '#fff' : color, borderRadius: 999, padding: '4px 30px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 6px 20px rgba(30,40,80,0.08)', display: 'flex', alignItems: 'center', gap: 14, ...fadeUp(f, start, 10), opacity: ease(f, start, 10) * (end !== undefined ? fadeTo(f, end, 0, 10) : 1) }}>
      {children}
    </div>
  );
};

/** Trap card: a red letter plus the wrong value. */
const TrapCard: React.FC<{ y: number; start: number; end?: number; letter: string; tex: string }> = ({ y, start, end, letter, tex }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: RX, top: y, display: 'flex', alignItems: 'center', gap: 24, background: C.card, border: `6px solid ${RED}`, borderRadius: 28, padding: '10px 36px', boxShadow: '0 8px 30px rgba(239,67,67,0.12)', opacity: ease(f, start, 10) * (end !== undefined ? fadeTo(f, end, 0, 10) : 1), transform: `translateY(${(1 - ease(f, start, 10)) * 18}px)` }}>
      <div style={{ fontSize: 64, fontWeight: 900, color: RED }}>{letter}</div>
      <Tex tex={tex} size={72} color={INK} />
    </div>
  );
};

const Hi: React.FC<{ a: number; b: number; children: React.ReactNode }> = ({ a, b, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, a, 10) * (1 - ease(f, b, 10));
  return <span style={{ background: `rgba(12,194,129,${0.24 * o})`, borderRadius: 8, padding: '0 4px', boxDecorationBreak: 'clone', WebkitBoxDecorationBreak: 'clone' }}>{children}</span>;
};

const QCard: React.FC<{ x?: number; y: number; w: number; size?: number; start?: number; hl?: [number, number][]; variant?: boolean }> = ({ x = RX, y, w, size = 48, start = 0, hl = [[-999, -998], [-999, -998], [-999, -998]], variant = false }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 30, padding: '24px 40px', fontSize: size, fontWeight: 600, lineHeight: 1.38, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, start) }}>
      {variant ? (
        <>
          <Hi a={hl[0][0]} b={hl[0][1]}>A coin with radius 2 moves around inside a square with side 15.</Hi> <Hi a={hl[1][0]} b={hl[1][1]}>Same rules: what is the area of the part it can never cover?</Hi>
        </>
      ) : (
        <>
          <Hi a={hl[0][0]} b={hl[0][1]}>A coin with radius 1 moves around inside a square with side 10.</Hi> <Hi a={hl[1][0]} b={hl[1][1]}>It must always touch at least one side of the square.</Hi>{' '}
          <Hi a={hl[2][0]} b={hl[2][1]}>What is the area of the part of the square that the coin can never cover?</Hi>
        </>
      )}
    </div>
  );
};

const CHOICES = ['40 - 4\\pi', '40 - 2\\pi', '40 - \\pi', '68 - 4\\pi', '68 - \\pi'];
const ChoiceGrid: React.FC<{ x?: number; y: number; w?: number; start: number; only?: number; green?: number }> = ({ x = RX, y, w = 1060, start, only, green }) => {
  const f = useCurrentFrame();
  const items = CHOICES.map((c, i) => ({ c, i })).filter(({ i }) => only === undefined || i === only);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, display: 'flex', flexWrap: 'wrap', gap: 18, ...fadeUp(f, start, 10) }}>
      {items.map(({ c, i }) => {
        const g = i === 2 && green !== undefined ? ease(f, green, 10) : 0;
        return (
          <div key={i} style={{ background: g > 0.5 ? OK : C.card, color: g > 0.5 ? '#fff' : INK, borderRadius: 18, padding: '6px 22px', display: 'flex', alignItems: 'center', boxShadow: g > 0.5 ? '0 8px 24px rgba(33,196,93,0.4)' : '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ color: g > 0.5 ? '#fff' : C.muted, fontSize: 48, fontWeight: 800, marginRight: 14 }}>{'ABCDE'[i]}</span>
            <Tex tex={c} size={56} />
          </div>
        );
      })}
    </div>
  );
};

const AnswerPill: React.FC<{ x: number; y: number; start: number; tex: string; letter?: string }> = ({ x, y, start, tex, letter }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  return (
    <>
      <Sequence from={start} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
      {s > 0 && (
        <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 22, background: OK, color: '#fff', borderRadius: 999, padding: '14px 46px', transform: `scale(${s})`, transformOrigin: 'left center', boxShadow: '0 16px 40px rgba(33,196,93,0.35)', whiteSpace: 'nowrap' }}>
          {letter && <div style={{ fontSize: 56, fontWeight: 900, opacity: 0.85 }}>{letter}</div>}
          <Tex tex={tex} size={84} />
        </div>
      )}
    </>
  );
};

const Check: React.FC<{ x: number; y: number; start: number; children: React.ReactNode }> = ({ x, y, start, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 20, fontSize: 48, fontWeight: 900, color: OK, ...fadeUp(f, start) }}>
      <svg width={58} height={58} viewBox="0 0 54 54">
        <circle cx={27} cy={27} r={27} fill={OK} />
        <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      {children}
    </div>
  );
};

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
/** Scene-relative frame of a spoken phrase in line i (words.json); throws when the phrase is not there. */
const wf = (s: Scene, i: number, phrase: string, nth = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t) && seen++ >= nth) return s.lines[i].from + ws[k][1];
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
const L = (s: Scene, i: number) => s.lines[i].from;

/** White square with every side labelled. */
const Board: React.FC<{ F: Fx; o?: number }> = ({ F, o = 1 }) => <SideLabels F={F} text={String(F.s)} o={o} />;

/** Radius line from the coin's centre to its right edge. */
const Radius: React.FC<{ F: Fx; c: [number, number]; o?: number }> = ({ F, c, o = 1 }) =>
  o <= 0.01 ? null : (
    <g opacity={o}>
      <line x1={gp(F, c[0], c[1])[0]} y1={gp(F, c[0], c[1])[1]} x2={gp(F, c[0] + F.r, c[1])[0]} y2={gp(F, c[0] + F.r, c[1])[1]} stroke={VIO} strokeWidth={6} />
      <Lbl p={add(gp(F, c[0] + F.r / 2, c[1]), [0, -30])} text={F.s === 15 ? '2' : '1'} color={VIO} />
    </g>
  );

const Sum: React.FC<{ x?: number; y: number; parts: [string, number][]; size?: number; color?: string; end?: number }> = ({ x = RX, y, parts, size = 60, color = INK, end }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 16, alignItems: 'center', whiteSpace: 'nowrap', opacity: end === undefined ? 1 : fadeTo(f, end, 0, 10) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ opacity: ease(f, s, 8) }}>
          <Tex tex={t} size={size} color={color} />
        </span>
      ))}
    </div>
  );
};

/** Trap chip with a red strike through the wrong idea. */
const Wrong: React.FC<{ y: number; start: number; strike: number; end?: number; children: React.ReactNode }> = ({ y, start, strike, end, children }) => {
  const f = useCurrentFrame();
  return (
    <Chip y={y} start={start} end={end} color={RED}>
      <span style={{ position: 'relative' }}>
        {children}
        {f > strike && <span style={{ position: 'absolute', left: -6, top: '52%', height: 7, borderRadius: 4, background: RED, width: `calc(${ease(f, strike, 12) * 100}% + 12px)` }} />}
      </span>
    </Chip>
  );
};

const ZClip: React.FC = () => (
  <clipPath id="zc">
    <rect x={90} y={135} width={700} height={690} />
  </clipPath>
);

// ---------- scenes ----------
const INTRO_D = 13.5; // how far the coin slides in the intro
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const F = INTRO;
  const c = loopXY(F, lin(f, wf(scene, 0, 'coin'), wf(scene, 0, 'touch')) * INTRO_D);
  return (
    <Stage>
      <SqFill F={F} />
      <SqLine F={F} />
      <Disc F={F} c={c} />
    </Stage>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const F = lerpFx(INTRO, IDLE, ease(f, 6, 40));
  const D = lin(f, wf(scene, 2, 'must'), wf(scene, 2, 'square') + 20) * (2 * loopLen(F) - INTRO_D) + INTRO_D; // goes on from where the intro stopped, ends at the bottom middle
  const c = loopXY(F, D);
  const hl = (i: number): [number, number] => [L(scene, i), L(scene, i) + scene.lines[i].frames - 4];
  const wall = v(f, wf(scene, 2, 'touch'), L(scene, 3));
  // the wall under the coin's current leg: bottom, right, top, left
  const k = loopCum(F).findIndex((d, i) => i > 0 && (D % loopLen(F)) <= d) - 1;
  const walls: [number, number, number, number][] = [[0, 0, 10, 0], [10, 0, 10, 10], [10, 10, 0, 10], [0, 10, 0, 0], [0, 0, 10, 0]];
  const [x1, y1, x2, y2] = walls[Math.max(0, k)];
  const radO = ease(f, wf(scene, 1, 'radius'), 10);
  return (
    <>
      <Stage>
        <SqFill F={F} />
        <SqLine F={F} />
        <line x1={gp(F, x1, y1)[0]} y1={gp(F, x1, y1)[1]} x2={gp(F, x2, y2)[0]} y2={gp(F, x2, y2)[1]} stroke={GRN} strokeWidth={14} strokeLinecap="round" opacity={wall} />
        <Disc F={F} c={c} glow={pulse(f, wf(scene, 3, 'coin'), 30)} />
        <Radius F={F} c={c} o={radO} />
        <Board F={F} o={ease(f, wf(scene, 1, 'side ten'), 10)} />
      </Stage>
      <QCard y={150} w={1060} start={4} hl={[hl(1), hl(2), hl(3)]} />
      <ChoiceGrid y={600} start={6} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const F = IDLE;
  const c = loopXY(F, lin(f, L(scene, 0), wf(scene, 0, 'walls') + 20) * 7);
  const tint = v(f, wf(scene, 1, 'covers'), wf(scene, 1, 'part') + 20);
  const [x, y] = gp(F, c[0], c[1]);
  return (
    <>
      <Stage>
        <SqFill F={F} />
        <SqLine F={F} />
        <circle cx={x} cy={y} r={F.r * F.u} fill={GRN} fillOpacity={0.55 * tint} />
        <Disc F={F} c={c} />
        <Board F={F} />
      </Stage>
      <Chip y={220} start={wf(scene, 0, 'hug')}>The coin hugs the walls</Chip>
      <Chip y={360} start={wf(scene, 0, 'area')} color={BLU}>Part it can't reach = ?</Chip>
      <Chip y={540} start={wf(scene, 1, 'covers')} color={VIO}>Covered once = not counted</Chip>
    </>
  );
};

const Try1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const F = IDLE;
  return (
    <>
      <Stage>
        <SqFill F={F} />
        <SqLine F={F} />
        <Disc F={F} c={[5, 1.5]} />
        <Radius F={F} c={[5, 1.5]} />
        <Board F={F} />
      </Stage>
      <div style={{ position: 'absolute', left: RX, top: 140, width: 1060, boxSizing: 'border-box', background: C.card, borderRadius: 26, padding: '14px 36px', fontSize: 48, fontWeight: 600, lineHeight: 1.3, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 0) }}>
        Coin radius 1, square side 10, always touching a side. Area it can never cover?
      </div>
      <ChoiceGrid y={430} w={670} start={0} />
      <Countdown scene={scene} seconds={5} x={1660} y={590} tick={TICK} />
    </>
  );
};

const SolMiddle: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const F = MAIN;
  const roll = lin(f, wf(scene, 4, 'coin'), wf(scene, 4, 'except'));
  const c = loopXY(F, roll * loopLen(F));
  const hole = ease(f, wf(scene, 2, 'square'), 14);
  const d1 = v(f, wf(scene, 0, 'one away'), L(scene, 2));
  const d2 = v(f, wf(scene, 1, 'one past'), L(scene, 2));
  const d3 = v(f, wf(scene, 1, 'two from'), L(scene, 3));
  const dims = v(f, wf(scene, 3, 'ten'), L(scene, 4));
  const corners = pulse(f, wf(scene, 4, 'except'), 40);
  const ghosts = v(f, wf(scene, 2, 'same'), L(scene, 3));
  return (
    <>
      <Stage>
        <SqFill F={F} />
        <TrackSweep F={F} p={roll} />
        <Patches F={F} o={hole} gaps={false} glow={pulse(f, wf(scene, 2, 'never'), 30)} />
        <SqLine F={F} />
        {([[1, 5], [9, 5], [5, 9]] as [number, number][]).map((g, i) => <Disc key={i} F={F} c={g} ghost o={ghosts} />)}
        <Disc F={F} c={c} />
        {[0, 1, 2, 3].map((k) => <circle key={k} cx={corner(F, k).P0[0]} cy={corner(F, k).P0[1]} r={20 + 26 * corners} fill="none" stroke={AMB} strokeWidth={9} opacity={corners} />)}
        <Dim a={gp(F, 5, 0)} b={gp(F, 5, 1)} label="1" off={[-82, 0]} o={d1} color={VIO} />
        <Dim a={gp(F, 5, 1)} b={gp(F, 5, 2)} label="1" off={[-82, 0]} o={d2} color={VIO} />
        <Dim a={gp(F, 6.7, 0)} b={gp(F, 6.7, 2)} label="2" off={[40, 0]} o={d3} size={56} />
        <Dim a={gp(F, 0, 5)} b={gp(F, 2, 5)} label="2" off={[0, -34]} o={dims} size={56} />
        <Dim a={gp(F, 8, 5)} b={gp(F, 10, 5)} label="2" off={[0, -34]} o={dims} size={56} />
        <Dim a={gp(F, 2, 5)} b={gp(F, 8, 5)} label="6" off={[0, -34]} o={v(f, wf(scene, 3, 'six'), L(scene, 4))} color={BLU} size={64} />
        <Lbl p={gp(F, 5, 5)} text="36" size={72} o={ease(f, wf(scene, 3, 'thirty six'), 10)} />
        <Board F={F} />
      </Stage>
      <Chip y={200} start={wf(scene, 0, 'stays')} end={L(scene, 1)} color={VIO}>Center stays 1 from the wall</Chip>
      <Sum y={200} end={L(scene, 2)} parts={[['1 + 1', wf(scene, 1, 'one past')], ['= 2', wf(scene, 1, 'two from')]]} />
      <Chip y={200} start={wf(scene, 2, 'same')} end={L(scene, 3)}>Never touched: a middle square</Chip>
      <Sum y={200} parts={[['10 - 2 - 2', wf(scene, 3, 'ten')], ['= 6', wf(scene, 3, 'six')]]} />
      <Sum y={330} parts={[['6 \\times 6', wf(scene, 3, 'six times')], ['= 36', wf(scene, 3, 'thirty six')]]} />
      <Chip y={480} start={wf(scene, 4, 'except')} color={AMB}>Except at the corners!</Chip>
    </>
  );
};

const SolCorners: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const out = wf(scene, 4, 'four gaps');
  const zt = ease(f, L(scene, 0), 36) * (1 - ease(f, out, 36));
  const F = lerpFx(MAIN, ZM, zt);
  const dx = 3 - 2 * ease(f, wf(scene, 0, 'coin'), wf(scene, 0, 'touches') - wf(scene, 0, 'coin'));
  const quad = ease(f, wf(scene, 2, 'quarter'), 14);
  const ghost = ease(f, L(scene, 2), 12);
  const lines1 = v(f, wf(scene, 1, 'one over'), L(scene, 2));
  const sqO = ease(f, wf(scene, 2, 'square'), 10) * (1 - ease(f, out, 10));
  const gapO = ease(f, wf(scene, 4, 'gap'), 10);
  const back = ease(f, out + 20, 14);
  const gl = Math.max(pulse(f, out + 30, 40), 0.8 * v(f, wf(scene, 4, 'gap'), out + 34));
  const ctr = gp(F, dx, 1);
  return (
    <>
      <Stage>
        <ZClip />
        <g clipPath={zt > 0.01 ? 'url(#zc)' : undefined}>
          <SqFill F={F} />
          <TrackShape F={F} o={back} />
          <path d={quadD(F, 0)} fill={GRN} fillOpacity={0.45 * quad * (1 - back)} />
          <Patches F={F} o={gapO} hole={back > 0.01} gaps={[true, back > 0.01, back > 0.01, back > 0.01]} glow={gl} />
          <path d={cornerSqD(F, 0)} fill="none" stroke={INK} strokeWidth={5} strokeDasharray="10 8" opacity={sqO} />
          <SqLine F={F} />
          <Disc F={F} c={[dx, 1]} o={1 - ghost} />
          <Disc F={F} c={[dx, 1]} ghost o={ghost * (1 - ease(f, out, 14))} />
          <g opacity={lines1}>
            <line x1={ctr[0]} y1={ctr[1]} x2={gp(F, dx, 0)[0]} y2={gp(F, dx, 0)[1]} stroke={VIO} strokeWidth={6} strokeDasharray="10 8" />
            <line x1={ctr[0]} y1={ctr[1]} x2={gp(F, 0, 1)[0]} y2={gp(F, 0, 1)[1]} stroke={VIO} strokeWidth={6} strokeDasharray="10 8" />
            <Lbl p={add(gp(F, 1, 0.5), [34, 0])} text="1" color={VIO} size={64} />
            <Lbl p={add(gp(F, 0.5, 1), [0, -34])} text="1" color={VIO} size={64} />
          </g>
        </g>
        <Board F={F} o={1 - zt} />
      </Stage>
      <Chip y={180} start={wf(scene, 0, 'touches')} end={L(scene, 1)}>Snug in the corner</Chip>
      <Chip y={180} start={wf(scene, 1, 'one over')} end={L(scene, 2)} color={VIO}>Center: 1 over, 1 up</Chip>
      <Chip y={180} start={wf(scene, 2, 'square')} end={L(scene, 3)}>1 by 1 corner square</Chip>
      <Chip y={310} start={wf(scene, 2, 'quarter')} end={L(scene, 3)} color={GRN}>Covered: a quarter circle</Chip>
      <Sum y={180} end={L(scene, 4)} parts={[['\\pi \\times 1 \\times 1', wf(scene, 3, 'pi times')], ['= \\pi', wf(scene, 3, 'pi', 1)]]} />
      <Row y={300} start={wf(scene, 3, 'pi over')} tex="\text{quarter} = \dfrac{\pi}{4}" end={L(scene, 4)} />
      <Row y={180} start={wf(scene, 4, 'square')} tex="\text{corner square} = 1" />
      <Row y={310} start={wf(scene, 4, 'one minus')} tex="\text{gap} = 1 - \dfrac{\pi}{4}" />
      <Sum y={480} parts={[['4 \\times \\left(1 - \\dfrac{\\pi}{4}\\right)', out], ['= 4 - \\pi', wf(scene, 4, 'four minus')]]} />
    </>
  );
};

const SolAdd: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const F = MAIN;
  const g1 = pulse(f, wf(scene, 0, 'middle'), 36);
  const g2 = pulse(f, wf(scene, 0, 'corner'), 36);
  const end = wf(scene, 2, 'forty');
  return (
    <>
      <Stage>
        <SqFill F={F} />
        <TrackShape F={F} />
        <Patches F={F} />
        <path d={holeD(F)} fill={AMB} fillOpacity={0.6 * g1} />
        {[0, 1, 2, 3].map((k) => <path key={k} d={gapD(F, k)} fill={AMB} stroke={AMB} strokeWidth={14 * g2} fillOpacity={0.8 * g2} strokeOpacity={g2} />)}
        <SqLine F={F} />
        <Lbl p={gp(F, 5, 5)} text="36" size={72} />
        <Board F={F} />
      </Stage>
      <Chip y={190} start={wf(scene, 0, 'five')} color={AMB}>5 patches: middle + 4 gaps</Chip>
      <Sum y={330} size={72} parts={[['36', wf(scene, 1, 'thirty six')], ['+\\, 4', wf(scene, 1, 'plus')], ['-\\, \\pi', wf(scene, 1, 'minus')]]} />
      <Confetti x={1400} y={650} start={end} seed={7} />
      <AnswerPill x={RX} y={480} start={end} tex="40 - \pi" letter="C" />
    </>
  );
};

const STRIPS: [number, number, number, number, boolean][] = [[1, 0, 9, 1, false], [9, 1, 10, 9, true], [1, 9, 9, 10, false], [0, 1, 1, 9, true]];
const rectPts = (F: Fx, x1: number, y1: number, x2: number, y2: number) => poly([gp(F, x1, y1), gp(F, x2, y1), gp(F, x2, y2), gp(F, x1, y2)]);
const sqD = (F: Fx, a: number, b: number) => `M${P(gp(F, a, a))} L${P(gp(F, b, a))} L${P(gp(F, b, b))} L${P(gp(F, a, b))} Z`;

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const F = MAIN;
  const T: Pt = [1660, 330];
  const slide = ease(f, wf(scene, 4, 'four quarters'), 44);
  const whole = ease(f, 2, 14) * (1 - ease(f, L(scene, 1), 12));
  const white = ease(f, wf(scene, 6, 'forty'), 14);
  const stripAt = wf(scene, 1, 'along');
  return (
    <>
      <Stage>
        <SqFill F={F} />
        <TrackShape F={F} o={whole} />
        {STRIPS.map(([x1, y1, x2, y2], i) => (
          <polygon key={i} points={rectPts(F, x1, y1, x2, y2)} fill={TEAL} stroke={TEAL} strokeWidth={4} opacity={ease(f, stripAt + 10 * i, 12)} fillOpacity={0.35} />
        ))}
        <path d={sqD(F, 1, 9) + sqD(F, 2, 8)} fill={BLU} fillOpacity={0.35} fillRule="evenodd" stroke={BLU} strokeWidth={4} opacity={ease(f, wf(scene, 2, 'ring'), 12)} />
        {[0, 1, 2, 3].map((k) => {
          const c = corner(F, k);
          const o = ease(f, wf(scene, 4, 'quarter') + 5 * k, 12);
          return (
            <g key={k}>
              <path d={quadD(F, k)} fill="none" stroke={INK} strokeWidth={3} strokeDasharray="6 6" opacity={0.5 * o * slide} />
              <path d={quadD(F, k)} fill={VIO} fillOpacity={0.4} stroke={VIO} strokeWidth={4} transform={`translate(${(T[0] - c.C[0]) * slide} ${(T[1] - c.C[1]) * slide})`} opacity={o} />
            </g>
          );
        })}
        <Lbl p={add(T, [0, F.u + 46])} text="π" size={64} color={VIO} o={ease(f, wf(scene, 4, 'pi'), 10)} />
        <Patches F={F} o={white} />
        <SqLine F={F} />
        {STRIPS.map(([x1, y1, x2, y2, vert], i) => (
          <Lbl key={i} p={gp(F, (x1 + x2) / 2, (y1 + y2) / 2)} text="8 × 1" size={48} rot={vert ? -90 : 0} o={ease(f, wf(scene, 1, 'eight') + 6 * i, 10)} />
        ))}
        <Dim a={gp(F, 1, 7)} b={gp(F, 9, 7)} label="8" off={[0, -32]} o={v(f, wf(scene, 2, 'eight'), L(scene, 4))} size={56} />
        <Dim a={gp(F, 2, 4)} b={gp(F, 8, 4)} label="6" off={[0, -32]} o={v(f, wf(scene, 2, 'six'), L(scene, 4))} color={BLU} size={56} />
        <Board F={F} />
      </Stage>
      <Chip y={180} start={wf(scene, 0, 'cover')} end={L(scene, 1)} color={GRN}>Cover first, then subtract</Chip>
      <Sum y={170} parts={[['4 \\times 8 \\times 1', wf(scene, 1, 'four strips')], ['= 32', wf(scene, 1, 'thirty two')]]} size={56} />
      <Sum y={270} parts={[['64 - 36', L(scene, 3)], ['= 28', wf(scene, 3, 'twenty eight')]]} size={56} />
      <Row y={370} start={wf(scene, 4, 'pi')} tex="\text{4 quarters} = \pi" />
      <Sum y={480} size={56} parts={[['32 + 28 = 60', wf(scene, 5, 'sixty')], ['\\Rightarrow \\text{covered} = 60 + \\pi', wf(scene, 5, 'covers sixty')]]} />
      <Sum y={600} size={64} parts={[['100', wf(scene, 6, 'hundred')], ['-\\, 60', wf(scene, 6, 'sixty')], ['-\\, \\pi', wf(scene, 6, 'and take')], ['= 40 - \\pi', wf(scene, 6, 'forty')]]} />
      <Check x={1620} y={605} start={wf(scene, 6, 'again')}>again!</Check>
      <Chip y={750} start={wf(scene, 7, 'covered')} color={BLU}>Neat covered pieces? Use this.</Chip>
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const zt = ease(f, L(scene, 1), 30) * (1 - ease(f, L(scene, 3), 30)) + ease(f, L(scene, 6), 30);
  const F = lerpFx(MAIN, ZM, Math.min(1, zt));
  const R = F.r * F.u;
  const c1 = gp(F, 1, 1);
  const a = ease(f, wf(scene, 0, 'whole'), 12) * (1 - ease(f, L(scene, 2), 10));
  const aGreen = ease(f, wf(scene, 1, 'quarter'), 12);
  const b = v(f, wf(scene, 2, 'half'), L(scene, 3));
  const big = ease(f, wf(scene, 3, 'middle'), 12) * (1 - ease(f, L(scene, 6), 10));
  const path = ease(f, wf(scene, 4, 'center'), 12) * (1 - ease(f, L(scene, 5), 10));
  const real = ease(f, wf(scene, 4, 'reaches'), 12) * (1 - ease(f, L(scene, 5), 10));
  const dW = v(f, wf(scene, 5, 'whole'), L(scene, 6));
  const habit = ease(f, L(scene, 6), 12);
  const shade = ease(f, wf(scene, 6, 'shade'), 12);
  return (
    <>
      <Stage>
        <ZClip />
        <g clipPath={Math.min(1, zt) > 0.01 ? 'url(#zc)' : undefined}>
          <SqFill F={F} />
          <path d={cornerSqD(F, 0)} fill="none" stroke={INK} strokeWidth={5} strokeDasharray="10 8" opacity={v(f, wf(scene, 1, 'corner'), L(scene, 3))} />
          {/* A, D: a whole circle at every corner */}
          {[[1, 1], [9, 1], [9, 9], [1, 9]].map(([x, y], i) => {
            const p = gp(F, x, y);
            return <circle key={i} cx={p[0]} cy={p[1]} r={R} fill={RED} fillOpacity={0.25} stroke={RED} strokeWidth={5} opacity={Math.max(a, dW)} />;
          })}
          <path d={quadD(F, 0)} fill={GRN} fillOpacity={0.7} opacity={aGreen * a} />
          {/* B: half a circle */}
          <path d={`M${c1[0]} ${c1[1] - R} A${R} ${R} 0 0 0 ${c1[0]} ${c1[1] + R} Z`} fill={RED} fillOpacity={0.3} stroke={RED} strokeWidth={5} opacity={b} />
          {/* E, D: middle taken as 8 by 8 */}
          <path d={sqD(F, 1, 9)} fill={RED} fillOpacity={0.18} stroke={RED} strokeWidth={6} opacity={big * (1 - path) * (1 - real)} />
          <path d={sqD(F, 1, 9)} fill="none" stroke={VIO} strokeWidth={7} strokeDasharray="18 13" opacity={path} />
          <path d={sqD(F, 2, 8)} fill={AMB} fillOpacity={0.35} stroke={AMB} strokeWidth={6} opacity={real} />
          <SqLine F={F} />
          {/* the habit sketch */}
          <g opacity={habit}>
            <path d={quadD(F, 0)} fill={GRN} fillOpacity={0.35} />
            <path d={gapD(F, 0)} fill={AMB} fillOpacity={0.8 * shade} stroke={AMB} strokeWidth={5} strokeOpacity={shade} />
            <Disc F={F} c={[1, 1]} />
          </g>
        </g>
        <Lbl p={gp(F, 5, 8)} text="8 by 8" color={RED} size={58} o={big * (1 - path) * (1 - real)} />
        <Lbl p={gp(F, 5, 5)} text="6 by 6" color={INK} size={58} o={real} />
        <Board F={F} o={1 - Math.min(1, zt)} />
      </Stage>
      <TrapCard y={170} start={0} end={L(scene, 2)} letter="A" tex="40 - 4\pi" />
      <Wrong y={330} start={wf(scene, 0, 'whole')} strike={wf(scene, 1, 'bigger')} end={L(scene, 2)}>Whole circle per corner</Wrong>
      <Sum y={470} end={L(scene, 2)} parts={[['\\pi > 1', wf(scene, 1, 'bigger')]]} />
      <TrapCard y={170} start={L(scene, 2)} end={L(scene, 3)} letter="B" tex="40 - 2\pi" />
      <Wrong y={330} start={wf(scene, 2, 'half')} strike={wf(scene, 2, 'still')} end={L(scene, 3)}>Half a circle per corner</Wrong>
      <TrapCard y={170} start={L(scene, 3)} end={L(scene, 5)} letter="E" tex="68 - \pi" />
      <Wrong y={330} start={wf(scene, 3, 'middle')} strike={wf(scene, 4, 'reaches')} end={L(scene, 5)}>Middle square 8 by 8</Wrong>
      <Chip y={470} start={wf(scene, 4, 'center')} end={L(scene, 5)} color={VIO}>8 by 8: the center's path</Chip>
      <Chip y={600} start={wf(scene, 4, 'reaches')} end={L(scene, 5)} color={AMB}>Never touched: 6 by 6</Chip>
      <TrapCard y={170} start={L(scene, 5)} end={L(scene, 6)} letter="D" tex="68 - 4\pi" />
      <Wrong y={330} start={wf(scene, 5, 'both')} strike={wf(scene, 5, 'and whole')} end={L(scene, 6)}>8 by 8 and whole circles</Wrong>
      <Chip y={190} start={wf(scene, 6, 'sketch')} color={GRN}>Habit: sketch the coin in a corner</Chip>
      <Chip y={330} start={wf(scene, 6, 'shade')} color={AMB}>Shade what it can't reach</Chip>
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const F = VIDLE;
  return (
    <>
      <Stage>
        <SqFill F={F} />
        <SqLine F={F} />
        <Disc F={F} c={[7.5, 3]} />
        <Radius F={F} c={[7.5, 3]} o={ease(f, wf(scene, 0, 'radius'), 10)} />
        <Board F={F} o={ease(f, wf(scene, 0, 'side'), 10)} />
      </Stage>
      <QCard y={170} w={1060} variant start={0} hl={[[L(scene, 0), L(scene, 0) + scene.lines[0].frames - 4], [L(scene, 1), L(scene, 1) + scene.lines[1].frames - 4], [-999, -998]]} />
      <Chip y={560} start={wf(scene, 1, 'area')} color={BLU}>Part it can never cover = ?</Chip>
    </>
  );
};

const Try2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const F = VIDLE;
  return (
    <>
      <Stage>
        <SqFill F={F} />
        <SqLine F={F} />
        <Disc F={F} c={[7.5, 3]} />
        <Radius F={F} c={[7.5, 3]} />
        <Board F={F} />
      </Stage>
      <div style={{ position: 'absolute', left: RX, top: 140, width: 1060, boxSizing: 'border-box', background: C.card, borderRadius: 26, padding: '14px 36px', fontSize: 48, fontWeight: 600, lineHeight: 1.3, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 0) }}>
        Coin radius 2, square side 15, always touching a side. Area it can never cover?
      </div>
      <Countdown scene={scene} seconds={5} x={1340} y={590} tick={TICK} />
    </>
  );
};

const VAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const out = wf(scene, 4, 'four gaps');
  const zt = ease(f, L(scene, 2), 30) * (1 - ease(f, out, 36));
  const F = lerpFx(VAR, ZV, zt);
  const quad = ease(f, wf(scene, 2, 'quarter'), 14);
  const hole = ease(f, wf(scene, 1, 'middle'), 12) * (1 - ease(f, L(scene, 2), 8));
  const back = ease(f, out + 20, 14);
  const gapO = ease(f, wf(scene, 4, 'gap'), 10);
  const gl = Math.max(pulse(f, out + 30, 40), 0.8 * v(f, wf(scene, 4, 'gap'), out + 34));
  const end = wf(scene, 6, 'sixty five');
  const coin: [number, number] = [7.5 - 5.5 * ease(f, L(scene, 2), 30), 2];
  return (
    <>
      <Stage>
        <ZClip />
        <g clipPath={zt > 0.01 ? 'url(#zc)' : undefined}>
          <SqFill F={F} />
          <TrackShape F={F} o={back} />
          <path d={quadD(F, 0)} fill={GRN} fillOpacity={0.45 * quad * (1 - back)} />
          <Patches F={F} o={Math.max(hole, gapO)} hole={hole > 0.01 || back > 0.01} gaps={back > 0.01 ? true : gapO > 0.01 ? [true, false, false, false] : false} glow={gl} />
          <path d={cornerSqD(F, 0)} fill="none" stroke={INK} strokeWidth={5} strokeDasharray="10 8" opacity={ease(f, wf(scene, 2, 'square'), 10) * (1 - ease(f, out, 10))} />
          <SqLine F={F} />
          <Disc F={F} c={coin} o={(1 - back) * (1 - ease(f, L(scene, 3), 10) * 0.6)} />
          <Dim a={gp(F, 10.4, 0)} b={gp(F, 10.4, 4)} label="4" off={[44, 0]} o={v(f, wf(scene, 0, 'four'), L(scene, 2))} color={VIO} size={56} />
          <Dim a={gp(F, 4, 9)} b={gp(F, 11, 9)} label="7" off={[0, -34]} o={v(f, wf(scene, 1, 'seven'), L(scene, 2))} color={BLU} size={64} />
        </g>
        <Board F={F} o={1 - zt} />
      </Stage>
      <Sum y={180} end={L(scene, 1)} parts={[['2 \\times 2 = 4', wf(scene, 0, 'two times')]]} />
      <Sum y={180} end={L(scene, 2)} parts={[['15 - 4 - 4', wf(scene, 1, 'fifteen')], ['= 7', wf(scene, 1, 'seven')]]} />
      <Sum y={310} end={L(scene, 2)} parts={[['7 \\times 7', wf(scene, 1, 'area')], ['= 49', wf(scene, 1, 'forty nine')]]} />
      <Chip y={180} start={wf(scene, 2, 'square')} end={L(scene, 3)}>2 by 2 corner square</Chip>
      <Chip y={310} start={wf(scene, 2, 'quarter')} end={L(scene, 3)} color={GRN}>Quarter circle, radius 2</Chip>
      <Sum y={180} end={L(scene, 4)} parts={[['\\pi \\times 2 \\times 2', wf(scene, 3, 'pi times')], ['= 4\\pi', wf(scene, 3, 'four pi')]]} />
      <Row y={310} start={wf(scene, 3, 'quarter')} tex="\text{quarter} = \pi" end={L(scene, 4)} />
      <Sum y={180} end={L(scene, 5)} parts={[['2 \\times 2', wf(scene, 4, 'two times')], ['= 4', wf(scene, 4, 'four')]]} />
      <Row y={300} start={wf(scene, 4, 'four minus')} tex="\text{gap} = 4 - \pi" end={L(scene, 5)} />
      <Sum y={420} end={L(scene, 5)} parts={[['4 \\times (4 - \\pi)', out], ['= 16 - 4\\pi', wf(scene, 4, 'sixteen')]]} />
      <Sum y={220} size={72} parts={[['49', wf(scene, 5, 'forty nine')], ['+\\, 16', wf(scene, 5, 'plus')], ['-\\, 4\\pi', wf(scene, 5, 'minus')]]} />
      <Confetti x={1300} y={500} start={end} seed={11} />
      <AnswerPill x={RX} y={400} start={end} tex="65 - 4\pi" />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const F = MAIN;
  const c: [number, number] = [5, 1];
  const d = v(f, wf(scene, 0, 'one radius'), L(scene, 1));
  const gl = pulse(f, wf(scene, 1, 'leftover'), 44);
  const patches = ease(f, wf(scene, 1, 'middle'), 12);
  return (
    <>
      <Stage>
        <SqFill F={F} />
        <TrackShape F={F} o={patches} />
        <Patches F={F} o={patches} glow={gl} />
        <SqLine F={F} />
        <DashedLoop F={F} id="dl-recap" ivs={[[-1, 40]]} o={1 - patches} />
        <Disc F={F} c={c} o={1 - patches} />
        <Dim a={gp(F, 5, 0)} b={gp(F, 5, 1)} label="1" off={[-82, 0]} o={d} color={VIO} />
        <Board F={F} />
      </Stage>
      <div style={{ position: 'absolute', left: RX, top: 230, width: 1000, background: C.card, borderRadius: 30, padding: '30px 46px', fontSize: 56, fontWeight: 900, lineHeight: 1.3, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, wf(scene, 0, 'center')) }}>
        The center stays one radius from the wall
      </div>
      <Chip y={460} start={wf(scene, 1, 'middle')} color={AMB}>Middle + corner gaps</Chip>
      <SignOff start={L(scene, 2)} text="Mind the corners!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-middle': SolMiddle,
  'sol1-corners': SolCorners,
  'sol1-add': SolAdd,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail: the off-scale coin against one wall of the square. No track, no middle square, no gaps.
export const Thumb: React.FC = () => {
  const T: Fx = { ox: 80, oy: 560, u: 52, s: 10, r: 1.5 };
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Out of', <span key="m" style={{ color: RED }}>Reach</span>]}>
      <svg viewBox="0 0 700 640" style={{ width: '100%', height: '100%' }}>
        <SqFill F={T} />
        <SqLine F={T} />
        <Arrow a={gp(T, 5.6, 1.5)} b={gp(T, 8.4, 1.5)} w={12} />
        <Disc F={T} c={[3.6, 1.5]} />
        <Radius F={T} c={[3.6, 1.5]} />
        <SideLabels F={T} text="10" />
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
void clamp;
