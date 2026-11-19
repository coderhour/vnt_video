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

export const SLUG = '2026-11-18-disc-rolls-in-square';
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
const MAIN: Fx = { ox: 180, oy: 690, u: 90, s: 6, r: 1 };
const ZM: Fx = { ox: 300, oy: 700, u: 198, s: 6, r: 1 }; // zoomed on the bottom-left corner
const VAR: Fx = { ox: 180, oy: 690, u: 54, s: 10, r: 2 };
const ZV: Fx = { ox: 300, oy: 700, u: 119, s: 10, r: 2 };
const INTRO: Fx = { ...MAIN, ox: 690 };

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

const QCard: React.FC<{ x?: number; y: number; w: number; size?: number; start?: number; hl?: [number, number][]; variant?: boolean }> = ({ x = RX, y, w, size = 44, start = 0, hl = [[-999, -998], [-999, -998], [-999, -998]], variant = false }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 30, padding: '24px 40px', fontSize: size, fontWeight: 600, lineHeight: 1.4, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, start) }}>
      {variant ? (
        <>
          <Hi a={hl[0][0]} b={hl[0][1]}>A disc with radius 2 rolls around the inside of a 10 by 10 square.</Hi> <Hi a={hl[1][0]} b={hl[1][1]}>What is the area of the part it passes over?</Hi>
        </>
      ) : (
        <>
          <Hi a={hl[0][0]} b={hl[0][1]}>A disc with radius 1 rolls around the inside of a 6 by 6 square.</Hi> <Hi a={hl[1][0]} b={hl[1][1]}>It always touches at least one side, until it comes back to where it started.</Hi>{' '}
          <Hi a={hl[2][0]} b={hl[2][1]}>What is the area of the part of the square the disc passes over?</Hi>
        </>
      )}
    </div>
  );
};

const CHOICES = ['28 - \\pi', '24 + \\pi', '32 - \\pi', '28 + \\pi', '32 + \\pi'];
const ChoiceGrid: React.FC<{ x?: number; y: number; start: number; only?: number; green?: number }> = ({ x = RX, y, start, only, green }) => {
  const f = useCurrentFrame();
  const items = CHOICES.map((c, i) => ({ c, i })).filter(({ i }) => only === undefined || i === only);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 1060, display: 'flex', flexWrap: 'wrap', gap: 18, ...fadeUp(f, start, 10) }}>
      {items.map(({ c, i }) => {
        const g = i === 3 && green !== undefined ? ease(f, green, 10) : 0;
        return (
          <div key={i} style={{ background: g > 0.5 ? OK : C.card, color: g > 0.5 ? '#fff' : INK, borderRadius: 18, padding: '8px 26px', display: 'flex', alignItems: 'center', boxShadow: g > 0.5 ? '0 8px 24px rgba(33,196,93,0.4)' : '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ color: g > 0.5 ? '#fff' : C.muted, fontSize: 36, fontWeight: 800, marginRight: 14 }}>{'ABCDE'[i]}</span>
            <Tex tex={c} size={58} />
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

const ZClip: React.FC = () => (
  <clipPath id="zc">
    <rect x={90} y={135} width={700} height={690} />
  </clipPath>
);

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const F = INTRO;
  const a = at(scene, 0, 0.04);
  const b = at(scene, 0, 0.76);
  const p = lin(f, a, b) * 0.5;
  const c = loopXY(F, p * loopLen(F));
  const rad = 1 - ease(f, a, 10);
  return (
    <Stage>
      <SqFill F={F} />
      <TrackSweep F={F} p={p} />
      <SqLine F={F} />
      <Disc F={F} c={c} />
      {rad > 0.01 && (
        <g opacity={rad}>
          <line x1={gp(F, 3, 1)[0]} y1={gp(F, 3, 1)[1]} x2={gp(F, 4, 1)[0]} y2={gp(F, 4, 1)[1]} stroke={VIO} strokeWidth={6} />
          <Lbl p={add(gp(F, 3.5, 1), [0, -30])} text="1" color={VIO} />
        </g>
      )}
      <SideLabels F={F} text="6" />
    </Stage>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const e = ease(f, 6, 40);
  const F = lerpFx(INTRO, MAIN, e);
  const a = at(scene, 2, 0.08);
  const b = at(scene, 2, 0.96);
  const D = lin(f, a, b) * loopLen(F);
  const c = loopXY(F, D);
  const hl = (i: number): [number, number] => [at(scene, i, 0), at(scene, i, 0.97)];
  return (
    <>
      <Stage>
        <SqFill F={F} />
        <SqLine F={F} />
        <Disc F={F} c={c} />
        <line x1={gp(F, 3, 1)[0]} y1={gp(F, 3, 1)[1]} x2={gp(F, 4, 1)[0]} y2={gp(F, 4, 1)[1]} stroke={VIO} strokeWidth={6} opacity={(1 - ease(f, a - 4, 10)) * ease(f, at(scene, 1, 0.5), 10)} />
        <Lbl p={add(gp(F, 3.5, 1), [0, -30])} text="1" color={VIO} o={(1 - ease(f, a - 4, 10)) * ease(f, at(scene, 1, 0.5), 10)} />
        <SideLabels F={F} text="6" />
      </Stage>
      <QCard y={150} w={1060} start={4} hl={[hl(1), hl(2), hl(3)]} />
      <ChoiceGrid y={560} start={6} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const F = MAIN;
  const a = at(scene, 0, 0.04);
  const b = at(scene, 0, 0.7);
  const p = lin(f, a, b) * 0.6;
  const c = loopXY(F, p * loopLen(F));
  return (
    <>
      <Stage>
        <SqFill F={F} />
        <TrackSweep F={F} p={p} />
        <SqLine F={F} />
        <Disc F={F} c={c} />
        <SideLabels F={F} text="6" />
      </Stage>
      <Chip y={190} start={at(scene, 0, 0.15)}>The disc hugs the walls</Chip>
      <Chip y={330} start={at(scene, 0, 0.62)} color={GRN}>Goal: area of the track = ?</Chip>
      <Chip y={500} start={at(scene, 1, 0.1)} color={VIO}>Covered even for a moment = track</Chip>
    </>
  );
};

const Try1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const F = MAIN;
  return (
    <>
      <Stage>
        <SqFill F={F} />
        <SqLine F={F} />
        <Disc F={F} c={[3, 1]} />
        <SideLabels F={F} text="6" />
      </Stage>
      <div style={{ position: 'absolute', left: RX, top: 150, width: 1000, background: C.card, borderRadius: 26, padding: '16px 36px', fontSize: 42, fontWeight: 600, lineHeight: 1.35, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 0) }}>
        Radius 1 disc, 6 by 6 square. What area does it pass over?
      </div>
      <Countdown scene={scene} seconds={5} x={1330} y={610} tick={TICK} />
    </>
  );
};

const SolCenter: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const F = MAIN;
  const L = loopLen(F);
  const q1 = lin(f, at(scene, 1, 0.05), at(scene, 1, 0.92));
  const q2 = lin(f, at(scene, 2, 0.03), at(scene, 2, 0.5));
  let D = 0;
  let lo = 0;
  let hi = 0;
  if (q2 > 0) {
    D = -2 - 14 * q2;
    lo = D;
    hi = 2;
  } else if (q1 > 0) {
    D = q1 * 6 <= 2 ? q1 * 6 : 4 - q1 * 6;
    hi = Math.min(2, q1 * 6);
    lo = Math.min(0, D);
  }
  void L;
  const c = loopXY(F, D);
  const m1 = ease(f, at(scene, 0, 0.45), 10) * (1 - ease(f, at(scene, 1, 0.02), 6));
  const m2 = ease(f, at(scene, 1, 0.82), 10) * (1 - ease(f, at(scene, 2, 0.02), 8));
  const four = ease(f, at(scene, 2, 0.84), 10);
  return (
    <>
      <Stage>
        <SqFill F={F} />
        <DashedLoop F={F} id="dl-center" ivs={[[lo, hi]]} />
        <SqLine F={F} />
        <Disc F={F} c={c} glow={pulse(f, at(scene, 0, 0.3), 40)} />
        <Dim a={gp(F, 3, 1)} b={gp(F, 3, 0)} label="1" off={[34, 0]} o={Math.max(m1, m2)} color={VIO} />
        <Dim a={gp(F, 1, 5.5)} b={gp(F, 5, 5.5)} label="4" off={[0, -4]} o={four} color={VIO} size={56} />
        <SideLabels F={F} text="6" />
      </Stage>
      <Chip y={180} start={at(scene, 0, 0.5)} end={at(scene, 1, 0.0)} color={VIO}>Center stays 1 from the wall</Chip>
      <Chip y={180} start={at(scene, 1, 0.05)} end={at(scene, 2, 0.0)} color={VIO}>A line 1 above the bottom</Chip>
      <Chip y={180} start={at(scene, 2, 0.05)} color={VIO}>A smaller square</Chip>
      <Row y={330} start={at(scene, 2, 0.58)} tex="6 - 1 - 1 = 4" />
    </>
  );
};

const SolHole: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const F = MAIN;
  const ghosts = ([[3, 5], [1, 3], [5, 3]] as [number, number][]).map((c, i) => ({ c, o: ease(f, at(scene, 1, 0.0 + 0.12 * i), 10) * (1 - ease(f, at(scene, 2, 0.0), 10)) }));
  const hole = ease(f, at(scene, 1, 0.5), 10);
  const gl = pulse(f, at(scene, 1, 0.62), 40);
  return (
    <>
      <Stage>
        <SqFill F={F} />
        <DashedLoop F={F} id="dl-hole" ivs={[[-1, 17]]} o={0.55} />
        <Patches F={F} o={hole} glow={gl} gaps={false} />
        <SqLine F={F} />
        {ghosts.map((g, i) => (
          <Disc key={i} F={F} c={g.c} ghost o={g.o} />
        ))}
        <Disc F={F} c={[3, 1]} />
        <Dim a={gp(F, 3, 0)} b={gp(F, 3, 1)} label="1" off={[34, 0]} o={ease(f, at(scene, 0, 0.18), 10) * (1 - ease(f, at(scene, 2, 0.0), 10))} color={VIO} size={46} />
        <Dim a={gp(F, 3, 1)} b={gp(F, 3, 2)} label="1" off={[34, 0]} o={ease(f, at(scene, 0, 0.45), 10) * (1 - ease(f, at(scene, 2, 0.0), 10))} color={VIO} size={46} />
        <Dim a={gp(F, 4.35, 0)} b={gp(F, 4.35, 2)} label="2" off={[40, 0]} o={ease(f, at(scene, 0, 0.78), 10) * (1 - ease(f, at(scene, 2, 0.0), 10))} size={56} />
        <Dim a={gp(F, 2, 4.3)} b={gp(F, 4, 4.3)} label="2" off={[0, -34]} o={ease(f, at(scene, 2, 0.3), 10)} size={56} />
        <SideLabels F={F} text="6" />
      </Stage>
      <Chip y={180} start={at(scene, 0, 0.7)} end={at(scene, 1, 0.0)} color={VIO}>Reach: 2 from the wall</Chip>
      <Chip y={180} start={at(scene, 1, 0.05)} end={at(scene, 2, 0.0)} color={VIO}>Same on every side</Chip>
      <Chip y={310} start={at(scene, 1, 0.55)} end={at(scene, 2, 0.0)}>A square in the middle: never touched</Chip>
      <Row y={200} start={at(scene, 2, 0.3)} tex="6 - 2 - 2 = 2" />
      <Row y={330} start={at(scene, 2, 0.62)} tex="\text{hole} = 2 \times 2 = 4" />
    </>
  );
};

const SolCorners: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const zt = ease(f, at(scene, 0, 0.1), 36) * (1 - ease(f, at(scene, 4, 0.66), 40));
  const F = lerpFx(MAIN, ZM, zt);
  const dx = 3 - 2 * ease(f, at(scene, 0, 0.3), 50);
  const discO = 1 - ease(f, at(scene, 4, 0.66), 20);
  const quad = ease(f, at(scene, 2, 0.5), 16);
  const ghostD = ease(f, at(scene, 2, 0.0), 12);
  const lines1 = ease(f, at(scene, 1, 0.3), 10) * (1 - ease(f, at(scene, 2, 0.0), 8));
  const sqO = ease(f, at(scene, 2, 0.1), 10) * (1 - ease(f, at(scene, 5, 0.0), 10));
  const gapGl = pulse(f, at(scene, 4, 0.3), 40);
  const ghostO = ease(f, at(scene, 4, 0.66), 14);
  const trackO = ease(f, at(scene, 5, 0.0), 14);
  const allGl = pulse(f, at(scene, 5, 0.25), 44);
  const ctr = gp(F, dx, 1);
  const cc = corner(F, 0);
  const gapLbl = (k: number): [Pt, Pt] => {
    const c = corner(F, k);
    const dir: Pt = [-(c.dx), c.dy]; // pointing into the square along the diagonal (screen)
    const tip: Pt = add(c.P0, [c.dx * 14, -c.dy * 14]);
    void dir;
    const lab: Pt = add(c.P0, [c.dx * 150, -c.dy * 85]);
    return [tip, lab];
  };
  return (
    <>
      <Stage>
        <ZClip />
        <g clipPath={zt > 0.01 ? 'url(#zc)' : undefined}>
          <SqFill F={F} />
          <TrackShape F={F} o={trackO} />
          <path d={quadD(F, 0)} fill={GRN} fillOpacity={0.45 * quad * (1 - trackO)} />
          <Patches F={F} o={Math.max(ghostO, ease(f, at(scene, 2, 0.1), 10))} glow={Math.max(gapGl * (1 - ghostO), allGl)} hole={ghostO > 0.01} gaps={[true, ghostO > 0.01, ghostO > 0.01, ghostO > 0.01]} />
          <path d={cornerSqD(F, 0)} fill="none" stroke={INK} strokeWidth={5} strokeDasharray="10 8" opacity={sqO} />
          <SqLine F={F} />
          <Disc F={F} c={[dx, 1]} o={discO * (1 - ghostD)} />
          <Disc F={F} c={[dx, 1]} ghost o={discO * ghostD} />
          <g opacity={lines1}>
            <line x1={ctr[0]} y1={ctr[1]} x2={gp(F, dx, 0)[0]} y2={gp(F, dx, 0)[1]} stroke={VIO} strokeWidth={6} strokeDasharray="10 8" />
            <line x1={ctr[0]} y1={ctr[1]} x2={gp(F, 0, 1)[0]} y2={gp(F, 0, 1)[1]} stroke={VIO} strokeWidth={6} strokeDasharray="10 8" />
            <Lbl p={add(gp(F, 1, 0.5), [34, 0])} text="1" color={VIO} />
            <Lbl p={add(gp(F, 0.5, 1), [0, -30])} text="1" color={VIO} />
          </g>
        </g>
        {/* five patches named at the end */}
        <g opacity={ease(f, at(scene, 5, 0.3), 12)}>
          <Lbl p={add(gp(F, 3, 3), [0, 0])} text="hole" size={54} color={INK} />
          {[0, 1, 2, 3].map((k) => {
            const [tip, lab] = gapLbl(k);
            return (
              <g key={k}>
                <line x1={tip[0]} y1={tip[1]} x2={lab[0] + (lab[0] > tip[0] ? -44 : 44)} y2={lab[1] + (lab[1] > tip[1] ? -16 : 16)} stroke={INK} strokeWidth={4} />
                <Lbl p={lab} text="gap" size={46} />
              </g>
            );
          })}
        </g>
      </Stage>
      <Chip y={180} start={at(scene, 2, 0.12)} end={at(scene, 3, 0.0)}>1 by 1 corner square</Chip>
      <Chip y={310} start={at(scene, 2, 0.55)} end={at(scene, 3, 0.0)} color={GRN}>The disc covers a quarter circle</Chip>
      <Row y={170} start={at(scene, 3, 0.2)} tex="\pi \times 1 \times 1 = \pi" end={at(scene, 5, 0.0)} />
      <Row y={270} start={at(scene, 3, 0.62)} tex="\text{quarter} = \dfrac{\pi}{4}" end={at(scene, 5, 0.0)} />
      <Row y={400} start={at(scene, 4, 0.05)} tex="\text{corner square} = 1" end={at(scene, 5, 0.0)} />
      <Row y={500} start={at(scene, 4, 0.3)} tex="\text{gap} = 1 - \dfrac{\pi}{4}" end={at(scene, 5, 0.0)} />
      <Row y={640} start={at(scene, 4, 0.62)} tex="4 \times \left(1 - \dfrac{\pi}{4}\right) = 4 - \pi" end={at(scene, 5, 0.0)} />
      <Chip y={200} start={at(scene, 5, 0.3)} color={AMB} size={54}>5 untouched patches</Chip>
      <Chip y={330} start={at(scene, 5, 0.5)} size={50}>1 hole + 4 corner gaps</Chip>
    </>
  );
};

const SolSubtract: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const F = MAIN;
  const holeGl = pulse(f, at(scene, 0, 0.55), 36);
  const gapGl = pulse(f, at(scene, 1, 0.25), 36);
  const end = at(scene, 2, 0.93);
  return (
    <>
      <Stage>
        <SqFill F={F} />
        <TrackShape F={F} />
        <Patches F={F} glow={Math.max(holeGl, gapGl) * 0.0} />
        <path d={holeD(F)} fill={AMB} fillOpacity={0.6 * holeGl} />
        {[0, 1, 2, 3].map((k) => <path key={k} d={gapD(F, k)} fill={AMB} fillOpacity={0.8 * gapGl} stroke={AMB} strokeWidth={8 * gapGl} />)}
        <SqLine F={F} />
        <SideLabels F={F} text="6" />
      </Stage>
      <Row y={170} start={at(scene, 0, 0.22)} tex="6 \times 6 = 36" />
      <Row y={270} start={at(scene, 0, 0.6)} tex="36 - 4 = 32" />
      <Row y={390} start={at(scene, 1, 0.3)} tex="32 - (4 - \pi)" />
      <Row y={500} start={at(scene, 1, 0.68)} tex="= 32 - 4 + \pi" />
      <Row y={620} start={at(scene, 2, 0.62)} tex="= 28 + \pi" color={OK} />
      <Confetti x={1500} y={700} start={end} seed={7} />
      <AnswerPill x={1180} y={600} start={end} tex="28 + \pi" letter="D" />
    </>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const F = MAIN;
  const T: Pt = [1650, 400];
  const R = F.r * F.u;
  const slide = ease(f, at(scene, 4, 0.5), 44);
  const ringO = ease(f, at(scene, 4, 0.3), 12);
  const hole = ease(f, at(scene, 6, 0.12), 14);
  const hl = v(f, at(scene, 1, 0.3), at(scene, 2, 0.0));
  const centre: Pt[] = [gp(F, 1, 1), gp(F, 5, 1), gp(F, 5, 5), gp(F, 1, 5)];
  const strips: [number, number, number, number, boolean][] = [[1, 0, 5, 1, false], [5, 1, 6, 5, true], [1, 5, 5, 6, false], [0, 1, 1, 5, true]];
  return (
    <>
      <Stage>
        <SqFill F={F} />
        <TrackShape F={F} hole={false} o={ease(f, 2, 14) * (1 - ease(f, at(scene, 2, 0.1), 12))} outline={0} />
        <path d={roundD(F)} fill="none" stroke={GRN} strokeWidth={5} opacity={ease(f, 2, 14) * (1 - ease(f, at(scene, 2, 0.1), 12))} />
        {/* the pieces */}
        <polygon points={poly(centre)} fill={BLU} fillOpacity={0.3 * ease(f, at(scene, 2, 0.15), 12)} stroke={BLU} strokeWidth={5} strokeOpacity={ease(f, at(scene, 2, 0.15), 12)} />
        {strips.map(([x1, y1, x2, y2], i) => (
          <polygon key={i} points={poly([gp(F, x1, y1), gp(F, x2, y1), gp(F, x2, y2), gp(F, x1, y2)])} fill={TEAL} fillOpacity={0.32 * ease(f, at(scene, 3, 0.1 + 0.12 * i), 12)} stroke={TEAL} strokeWidth={5} strokeOpacity={ease(f, at(scene, 3, 0.1 + 0.12 * i), 12)} />
        ))}
        {[0, 1, 2, 3].map((k) => {
          const c = corner(F, k);
          const tr = `translate(${(T[0] - c.C[0]) * slide} ${(T[1] - c.C[1]) * slide})`;
          const o = ease(f, at(scene, 4, 0.05 + 0.06 * k), 12);
          return (
            <g key={k}>
              <path d={quadD(F, k)} fill="none" stroke={INK} strokeWidth={3} strokeDasharray="6 6" opacity={0.5 * o * slide} />
              <path d={quadD(F, k)} fill={VIO} fillOpacity={0.32} stroke={VIO} strokeWidth={5} transform={tr} opacity={o} />
            </g>
          );
        })}
        <circle cx={T[0]} cy={T[1]} r={R} fill="none" stroke={INK} strokeWidth={4} strokeDasharray="8 8" opacity={ringO * (1 - slide)} />
        <Lbl p={T} text="π" size={64} color={VIO} o={ease(f, at(scene, 4, 0.85), 10)} />
        {/* outer boundary highlight */}
        <path d={roundD(F)} fill="none" stroke={INK} strokeWidth={9} opacity={0.9 * hl} />
        <path d={roundD(F)} fill="none" stroke={INK} strokeWidth={5} opacity={ease(f, at(scene, 2, 0.1), 10)} />
        <Patches F={F} o={hole} gaps={false} />
        <SqLine F={F} o={0.35} />
        {/* piece labels */}
        <Lbl p={gp(F, 3, 3)} text="4 by 4" size={54} o={ease(f, at(scene, 2, 0.55), 10) * (1 - hole)} />
        {strips.map(([x1, y1, x2, y2, vert], i) => (
          <Lbl key={i} p={gp(F, (x1 + x2) / 2, (y1 + y2) / 2)} text="4 × 1" size={50} rot={vert ? -90 : 0} o={ease(f, at(scene, 3, 0.2 + 0.12 * i), 10)} />
        ))}
      </Stage>
      <Chip y={180} start={at(scene, 0, 0.35)} end={at(scene, 1, 0.0)} color={GRN}>Outer shape first, then the hole</Chip>
      <Chip y={180} start={at(scene, 1, 0.1)} end={at(scene, 2, 0.0)} color={GRN}>A square with rounded corners</Chip>
      <Row y={180} start={at(scene, 2, 0.6)} tex="4 \times 4 = 16" />
      <Row y={290} start={at(scene, 3, 0.55)} tex="4 \times (4 \times 1) = 16" />
      <Row y={500} start={at(scene, 5, 0.3)} tex="16 + 16 + \pi = 32 + \pi" />
      <Row y={620} start={at(scene, 6, 0.3)} tex="32 + \pi - 4 = 28 + \pi" />
      <Check x={1420} y={620} start={at(scene, 6, 0.85)}>again!</Check>
      <Chip y={750} start={at(scene, 7, 0.45)} color={BLU}>rectangles + circle pieces</Chip>
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const quadMix = ease(f, at(scene, 2, 0.74), 12);
  const zt = ease(f, at(scene, 6, 0.08), 30);
  const F = lerpFx(MAIN, ZM, zt);
  const l0 = ease(f, 0, 12) * (1 - ease(f, at(scene, 1, 0.0), 10));
  const qRed = ease(f, at(scene, 1, 0.45), 12) * (1 - ease(f, at(scene, 3, 0.0), 10));
  const hole2 = ease(f, at(scene, 4, 0.4), 12) * (1 - ease(f, at(scene, 5, 0.0), 10));
  const quadCol = (k: number) => (k >= 0 && quadMix > 0.5 ? OK : RED);
  const redHole = l0;
  const corner0 = ease(f, at(scene, 6, 0.3), 12);
  return (
    <>
      <Stage>
        <defs>
          <pattern id="stripes" width={22} height={22} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <rect width={22} height={22} fill="#fff" />
            <rect width={10} height={22} fill={RED} fillOpacity={0.55} />
          </pattern>
          <ZClip />
        </defs>
        <g clipPath={zt > 0.01 ? 'url(#zc)' : undefined}>
          <SqFill F={F} />
          {/* L0: outer shape, hole NOT cut out */}
          <TrackShape F={F} hole={false} o={redHole} />
          <path d={holeD(F)} fill="url(#stripes)" stroke={RED} strokeWidth={6} opacity={redHole} />
          {/* L1 on: the real track with its patches */}
          <TrackShape F={F} o={(1 - redHole) * (1 - zt)} />
          <Patches F={F} o={(1 - redHole) * (1 - zt)} gaps={zt < 0.5 ? true : [true, false, false, false]} hole={zt < 0.5} />
          {/* L1-L2: the covered quarters wrongly called gaps */}
          {[0, 1, 2, 3].map((k) => (
            <path key={k} d={quadD(F, k)} fill={quadCol(k)} fillOpacity={0.5 * qRed * (zt > 0.5 ? 0 : 1)} stroke={quadCol(k)} strokeWidth={4 * qRed} strokeOpacity={qRed} />
          ))}
          {/* L4: hole twice */}
          <path d={holeD(F)} fill={RED} fillOpacity={0.35 * hole2} stroke={RED} strokeWidth={6} strokeOpacity={hole2} />
          <SqLine F={F} />
          {/* L6: the habit sketch, disc snug in the corner with the gap shaded */}
          <g opacity={corner0}>
            <path d={quadD(F, 0)} fill={GRN} fillOpacity={0.35} />
            <path d={gapD(F, 0)} fill={AMB} fillOpacity={0.7} stroke={AMB} strokeWidth={5} />
            <Disc F={F} c={[1, 1]} />
          </g>
        </g>
        <Lbl p={gp(F, 3, 3)} text="twice!" color={RED} size={58} o={hole2} />
        <SideLabels F={F} text="6" o={1 - zt} />
      </Stage>
      <TrapCard y={170} start={0} end={at(scene, 1, 0.0)} letter="E" tex="32 + \pi" />
      <Chip y={335} start={at(scene, 0, 0.5)} end={at(scene, 1, 0.0)} color={RED}>Forgot the hole</Chip>
      <TrapCard y={170} start={at(scene, 1, 0.0)} end={at(scene, 3, 0.0)} letter="C" tex="32 - \pi" />
      <Chip y={335} start={at(scene, 1, 0.45)} end={at(scene, 2, 0.0)} color={RED}>Gap = the quarter circle?</Chip>
      <Row y={330} start={at(scene, 2, 0.45)} tex="36 - 4 - \pi = 32 - \pi" end={at(scene, 3, 0.0)} />
      <Chip y={450} start={at(scene, 2, 0.74)} end={at(scene, 3, 0.0)} color={OK}>The disc COVERS these</Chip>
      <TrapCard y={170} start={at(scene, 3, 0.0)} end={at(scene, 4, 0.0)} letter="A" tex="28 - \pi" />
      <Chip y={335} start={at(scene, 3, 0.3)} end={at(scene, 4, 0.0)} color={RED}>Dropped the parentheses</Chip>
      <Row y={430} start={at(scene, 3, 0.45)} tex="32 - (4 - \pi)" color={OK} end={at(scene, 4, 0.0)} />
      <Row y={540} start={at(scene, 3, 0.62)} tex="32 - 4 - \pi = 28 - \pi" strike={at(scene, 3, 0.88)} color={RED} end={at(scene, 4, 0.0)} />
      <TrapCard y={170} start={at(scene, 4, 0.0)} end={at(scene, 6, 0.0)} letter="B" tex="24 + \pi" />
      <Chip y={335} start={at(scene, 4, 0.4)} end={at(scene, 6, 0.0)} color={RED}>Hole taken away twice</Chip>
      <Row y={430} start={at(scene, 5, 0.1)} tex="36 - 4 = 32" end={at(scene, 6, 0.0)} />
      <Row y={540} start={at(scene, 5, 0.4)} tex="32 \mathbin{\color{#ef4343}-} {\color{#ef4343}4} - (4 - \pi) = 24 + \pi" end={at(scene, 6, 0.0)} />
      <Chip y={180} start={at(scene, 6, 0.3)} color={GRN} size={50}>Habit: sketch the disc in a corner</Chip>
      <Chip y={310} start={at(scene, 6, 0.6)} color={AMB} size={50}>Shade what it can't reach</Chip>
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const F = VAR;
  return (
    <>
      <Stage>
        <g opacity={ease(f, 0, 14)}>
          <SqFill F={F} />
          <SqLine F={F} />
          <Disc F={F} c={[5, 2]} />
          <line x1={gp(F, 5, 2)[0]} y1={gp(F, 5, 2)[1]} x2={gp(F, 7, 2)[0]} y2={gp(F, 7, 2)[1]} stroke={VIO} strokeWidth={6} />
          <Lbl p={add(gp(F, 6, 2), [0, -30])} text="2" color={VIO} />
          <SideLabels F={F} text="10" />
        </g>
      </Stage>
      <QCard y={170} w={1060} variant start={at(scene, 0, 0.35)} hl={[[at(scene, 0, 0.35), at(scene, 0, 0.98)], [at(scene, 1, 0.0), at(scene, 1, 0.98)], [-999, -998]]} />
    </>
  );
};

const Try2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const F = VAR;
  return (
    <>
      <Stage>
        <SqFill F={F} />
        <SqLine F={F} />
        <Disc F={F} c={[5, 2]} />
        <SideLabels F={F} text="10" />
      </Stage>
      <div style={{ position: 'absolute', left: RX, top: 150, width: 1000, background: C.card, borderRadius: 26, padding: '16px 36px', fontSize: 42, fontWeight: 600, lineHeight: 1.35, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 0) }}>
        Radius 2 disc, 10 by 10 square. What area does it pass over?
      </div>
      <Countdown scene={scene} seconds={5} x={1330} y={610} tick={TICK} />
    </>
  );
};

const VAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const zt = ease(f, at(scene, 2, 0.08), 30) * (1 - ease(f, at(scene, 5, 0.05), 36));
  const F = lerpFx(VAR, ZV, zt);
  const quad = ease(f, at(scene, 2, 0.6), 16);
  const trackO = ease(f, at(scene, 5, 0.05), 20);
  const holeO = Math.max(ease(f, at(scene, 1, 0.45), 12), trackO);
  const gapGl = pulse(f, at(scene, 4, 0.3), 40);
  const hGl = pulse(f, at(scene, 1, 0.78), 40);
  const allGl = pulse(f, at(scene, 5, 0.1), 40) * trackO;
  const showGaps = ease(f, at(scene, 2, 0.1), 10);
  const end = at(scene, 5, 0.93);
  const fAll = ease(f, at(scene, 5, 0.05), 20);
  return (
    <>
      <Stage>
        <ZClip />
        <g clipPath={zt > 0.01 ? 'url(#zc)' : undefined}>
          <SqFill F={F} />
          <TrackShape F={F} o={trackO} />
          <path d={quadD(F, 0)} fill={GRN} fillOpacity={0.45 * quad * (1 - trackO)} />
          <Patches F={F} o={Math.max(holeO, showGaps)} glow={Math.max(hGl * (1 - trackO), gapGl * 0.9, allGl)} hole={zt < 0.3} gaps={zt > 0.3 ? [true, false, false, false] : fAll > 0.01} />
          <path d={cornerSqD(F, 0)} fill="none" stroke={INK} strokeWidth={5} strokeDasharray="10 8" opacity={ease(f, at(scene, 2, 0.1), 10) * (1 - fAll)} />
          <SqLine F={F} />
          <Disc F={F} c={zt > 0.3 ? [2, 2] : [5, 2]} o={1 - trackO} />
          <Dim a={gp(F, 7.7, 0)} b={gp(F, 7.7, 4)} label="4" off={[44, 0]} o={ease(f, at(scene, 0, 0.55), 10) * (1 - ease(f, at(scene, 1, 0.0), 8))} color={VIO} size={56} />
          <Dim a={gp(F, 4, 6.4)} b={gp(F, 6, 6.4)} label="2" off={[0, -34]} o={ease(f, at(scene, 1, 0.5), 10) * (1 - zt)} size={56} />
        </g>
        <SideLabels F={F} text="10" o={1 - zt} />
      </Stage>
      <Row y={180} start={at(scene, 0, 0.45)} tex="2 \times 2 = 4" end={at(scene, 1, 0.0)} />
      <Row y={180} start={at(scene, 1, 0.3)} tex="10 - 4 - 4 = 2" end={at(scene, 2, 0.0)} />
      <Row y={300} start={at(scene, 1, 0.7)} tex="\text{hole} = 2 \times 2 = 4" end={at(scene, 2, 0.0)} />
      <Chip y={180} start={at(scene, 2, 0.15)} end={at(scene, 3, 0.0)}>2 by 2 corner square</Chip>
      <Chip y={310} start={at(scene, 2, 0.6)} end={at(scene, 3, 0.0)} color={GRN}>quarter circle, radius 2</Chip>
      <Row y={180} start={at(scene, 3, 0.35)} tex="\pi \times 2 \times 2 = 4\pi" end={at(scene, 4, 0.0)} />
      <Row y={300} start={at(scene, 3, 0.75)} tex="\text{quarter} = \pi" end={at(scene, 4, 0.0)} />
      <Row y={180} start={at(scene, 4, 0.1)} tex="2 \times 2 = 4" end={at(scene, 5, 0.0)} />
      <Row y={300} start={at(scene, 4, 0.4)} tex="\text{gap} = 4 - \pi" end={at(scene, 5, 0.0)} />
      <Row y={420} start={at(scene, 4, 0.72)} tex="4 \times (4 - \pi) = 16 - 4\pi" end={at(scene, 5, 0.0)} />
      <Row y={170} start={at(scene, 5, 0.12)} tex="10 \times 10 = 100" />
      <Row y={290} start={at(scene, 5, 0.5)} tex="100 - 4 - 16 + 4\pi = 80 + 4\pi" />
      <Confetti x={1400} y={650} start={end} seed={11} />
      <AnswerPill x={1100} y={560} start={end} tex="80 + 4\pi" />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const F = MAIN;
  const o = ease(f, at(scene, 0, 0.0), 14);
  const gl = pulse(f, at(scene, 1, 0.45), 44);
  const labels = ease(f, at(scene, 1, 0.3), 12);
  return (
    <>
      <Stage>
        <g opacity={o}>
          <SqFill F={F} />
          <TrackShape F={F} />
          <Patches F={F} glow={gl} />
          <SqLine F={F} />
          <SideLabels F={F} text="6" />
        </g>
        <g opacity={labels}>
          <Lbl p={gp(F, 3, 3)} text="hole" size={54} />
          {[0, 1, 2, 3].map((k) => {
            const c = corner(F, k);
            const lab: Pt = add(c.P0, [c.dx * 150, -c.dy * 85]);
            const tip: Pt = add(c.P0, [c.dx * 14, -c.dy * 14]);
            return (
              <g key={k}>
                <line x1={tip[0]} y1={tip[1]} x2={lab[0] + (lab[0] > tip[0] ? -44 : 44)} y2={lab[1] + (lab[1] > tip[1] ? -16 : 16)} stroke={INK} strokeWidth={4} />
                <Lbl p={lab} text="gap" size={46} />
              </g>
            );
          })}
        </g>
      </Stage>
      <div style={{ position: 'absolute', left: RX, top: 230, width: 1000, background: C.card, borderRadius: 30, padding: '30px 46px', boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, at(scene, 0, 0.35)) }}>
        <div style={{ fontSize: 60, fontWeight: 900, lineHeight: 1.3 }}>
          Covered = whole <span style={{ color: RED }}>−</span> what it misses
        </div>
      </div>
      <Chip y={470} start={at(scene, 1, 0.3)} color={AMB} size={48}>1 hole + 4 corner gaps</Chip>
      <SignOff start={at(scene, 2, 0.1)} text="Mind the corners!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-center': SolCenter,
  'sol1-hole': SolHole,
  'sol1-corners': SolCorners,
  'sol1-subtract': SolSubtract,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, poster.jpg): a disc snug in the corner of a 6 by 6 square, its centre's dashed path and a motion arrow. No track, no answer.
export const Thumb: React.FC = () => {
  const T: Fx = { ox: 64, oy: 570, u: 82, s: 6, r: 1 };
  const c = gp(T, 1, 1);
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['What', 'does it', <span key="m" style={{ color: RED }}>miss?</span>]}>
      <svg viewBox="0 0 700 640" style={{ width: '100%', height: '100%' }}>
        <SqFill F={T} />
        <polyline points={poly([gp(T, 1, 1), gp(T, 5, 1), gp(T, 5, 5), gp(T, 1, 5), gp(T, 1, 1)])} fill="none" stroke={VIO} strokeWidth={8} strokeDasharray="18 13" strokeLinejoin="round" />
        <SqLine F={T} />
        <Arrow a={gp(T, 2.2, 1)} b={gp(T, 3.7, 1)} w={12} />
        <Disc F={T} c={[1, 1]} />
        <line x1={c[0]} y1={c[1]} x2={c[0]} y2={gp(T, 1, 0)[1]} stroke={VIO} strokeWidth={6} />
        <Lbl p={add(c, [30, 40])} text="1" color={VIO} size={52} />
        <SideLabels F={T} text="6" />
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
void clamp;
