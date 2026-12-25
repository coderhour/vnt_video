import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage, type Pt } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Confetti } from '../../lib/ui';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-flat-coin-box-floor';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const VIO = C.violet;
const GRN = C.primary; // covered
const OK = C.green;
const RED = C.red;
const AMB = C.amber;
const BLU = C.blue;
const TEAL = '#14b8a6';
const INK = C.ink;

// ---------- geometry: box w by h, coin radius r, u px per unit, origin = bottom-left corner ----------
// Before the first pause the coin is drawn OFF-scale (r 1.7, labelled "1"; variant r 2, labelled "3").
type Fx = { ox: number; oy: number; u: number; w: number; h: number; r: number };
const TRUE: Fx = { ox: 180, oy: 690, u: 90, w: 6, h: 6, r: 1 };
const OFF: Fx = { ...TRUE, r: 1.7 };
const ZM: Fx = { ...TRUE, ox: 300, oy: 700, u: 198 };
const VAR: Fx = { ox: 180, oy: 690, u: 54, w: 10, h: 8, r: 3 };
const VARX: Fx = { ...VAR, r: 2 };
const ZV: Fx = { ...VAR, ox: 230, oy: 720, u: 85 };
const INTRO: Fx = { ...OFF, ox: 690 };

const gp = (F: Fx, x: number, y: number): Pt => [F.ox + F.u * x, F.oy - F.u * y];
const lerpFx = (a: Fx, b: Fx, t: number): Fx => ({ ...a, r: a.r + (b.r - a.r) * t, ox: a.ox + (b.ox - a.ox) * t, oy: a.oy + (b.oy - a.oy) * t, u: a.u + (b.u - a.u) * t });
const P = (p: Pt) => `${p[0].toFixed(2)} ${p[1].toFixed(2)}`;
const add = (p: Pt, d: Pt): Pt => [p[0] + d[0], p[1] + d[1]];
const poly = (q: Pt[]) => q.map(P).join(' ');
const pulse = (f: number, start: number, dur = 36) => Math.sin(Math.PI * Math.min(1, Math.max(0, (f - start) / dur)));
const lin = (f: number, a: number, b: number) => Math.min(1, Math.max(0, (f - a) / (b - a)));
const sweepOf = (A: Pt, B: Pt, Cc: Pt) => ((A[0] - Cc[0]) * (B[1] - Cc[1]) - (A[1] - Cc[1]) * (B[0] - Cc[0]) > 0 ? 1 : 0);

/** Corner k: 0 bottom-left, 1 bottom-right, 2 top-right, 3 top-left. P1/P2 = where the coin touches the two walls, C = its centre. */
const corner = (F: Fx, k: number) => {
  const ex = k === 1 || k === 2 ? 1 : 0;
  const ey = k >= 2 ? 1 : 0;
  const dx = ex ? -1 : 1;
  const dy = ey ? -1 : 1;
  const X = ex * F.w;
  const Y = ey * F.h;
  return { X, Y, dx, dy, P0: gp(F, X, Y), P1: gp(F, X + dx * F.r, Y), P2: gp(F, X, Y + dy * F.r), C: gp(F, X + dx * F.r, Y + dy * F.r), c: [X + dx * F.r, Y + dy * F.r] as [number, number] };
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
/** Half circle at corner k: the half of the coin facing the corner. */
const halfD = (F: Fx, k: number) => {
  const c = corner(F, k);
  const R = F.r * F.u;
  const nx = c.P0[0] - c.C[0];
  const ny = c.P0[1] - c.C[1];
  const n = Math.hypot(nx, ny);
  const tx = (-ny / n) * R;
  const ty = (nx / n) * R;
  return `M${P([c.C[0] + tx, c.C[1] + ty])} A${R} ${R} 0 0 0 ${P([c.C[0] - tx, c.C[1] - ty])} Z`;
};
const cornerSqD = (F: Fx, k: number) => {
  const c = corner(F, k);
  return `M${P(c.P0)} L${P(c.P1)} L${P(c.C)} L${P(c.P2)} Z`;
};
/** The covered part: the box with its corners rounded by quarter circles of radius r. */
const roundD = (F: Fx) => {
  const { w, h, r } = F;
  const R = r * F.u;
  const p = (x: number, y: number) => P(gp(F, x, y));
  return `M${p(r, 0)} L${p(w - r, 0)} A${R} ${R} 0 0 0 ${p(w, r)} L${p(w, h - r)} A${R} ${R} 0 0 0 ${p(w - r, h)} L${p(r, h)} A${R} ${R} 0 0 0 ${p(0, h - r)} L${p(0, r)} A${R} ${R} 0 0 0 ${p(r, 0)} Z`;
};
const boxPts = (F: Fx) => [gp(F, 0, 0), gp(F, F.w, 0), gp(F, F.w, F.h), gp(F, 0, F.h)];
const cornerCs = (F: Fx): [number, number][] => [0, 1, 2, 3].map((k) => corner(F, k).c);

// a path of coin centres (units): length helpers
const cum = (pts: [number, number][]) => pts.reduce<number[]>((a, p, i) => [...a, i ? a[i - 1] + Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]) : 0], []);
const pathAt = (pts: [number, number][], d: number): [number, number] => {
  const c = cum(pts);
  for (let i = 1; i < pts.length; i++) {
    if (d <= c[i] + 1e-9) {
      const t = (d - c[i - 1]) / (c[i] - c[i - 1]);
      return [pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * t, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * t];
    }
  }
  return pts[pts.length - 1];
};
const pathPoly = (F: Fx, pts: [number, number][], d: number): Pt[] => {
  const c = cum(pts);
  const out: Pt[] = [gp(F, ...pts[0])];
  for (let i = 1; i < pts.length; i++) if (c[i] < d - 1e-9) out.push(gp(F, ...pts[i]));
  out.push(gp(F, ...pathAt(pts, d)));
  return out;
};
/** Loose glide of the centre inside the box, never past the walls. */
const glide = (F: Fx, f: number): [number, number] => {
  const a = (F.w / 2 - F.r) * 0.96;
  const b = (F.h / 2 - F.r) * 0.96;
  return [F.w / 2 + a * (0.72 * Math.sin(0.07 * f + 0.3) + 0.28 * Math.sin(0.19 * f)), F.h / 2 + b * (0.72 * Math.sin(0.055 * f + 1.7) + 0.28 * Math.sin(0.17 * f + 0.5))];
};

// ---------- SVG pieces ----------
const Lbl: React.FC<{ p: Pt; text: string; color?: string; size?: number; o?: number; anchor?: 'start' | 'middle' | 'end'; rot?: number }> = ({ p, text, color = INK, size = 52, o = 1, anchor = 'middle', rot = 0 }) =>
  o <= 0.01 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor={anchor} dominantBaseline="central" paintOrder="stroke" stroke={C.card} strokeWidth={10} strokeLinejoin="round" transform={rot ? `rotate(${rot} ${p[0]} ${p[1]})` : undefined}>
      {text}
    </text>
  );

/** A measuring line between two points with end ticks and a label. */
const Dim: React.FC<{ a: Pt; b: Pt; label: string; off?: Pt; o?: number; color?: string; size?: number }> = ({ a, b, label, off = [0, 0], o = 1, color = INK, size = 50 }) => {
  if (o <= 0.01) return null;
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const n = Math.hypot(dx, dy) || 1;
  const px = (-dy / n) * 12;
  const py = (dx / n) * 12;
  return (
    <g opacity={o} stroke={color} strokeWidth={5} strokeLinecap="round">
      <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} />
      <line x1={a[0] - px} y1={a[1] - py} x2={a[0] + px} y2={a[1] + py} />
      <line x1={b[0] - px} y1={b[1] - py} x2={b[0] + px} y2={b[1] + py} />
      <Lbl p={add([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], off)} text={label} color={color} size={size} />
    </g>
  );
};

const SqFill: React.FC<{ F: Fx; color?: string }> = ({ F, color = '#fff' }) => <polygon points={poly(boxPts(F))} fill={color} />;
const SqLine: React.FC<{ F: Fx; o?: number }> = ({ F, o = 1 }) => <polygon points={poly(boxPts(F))} fill="none" stroke={INK} strokeWidth={7} strokeLinejoin="round" opacity={o} />;

const SideLabels: React.FC<{ F: Fx; o?: number }> = ({ F, o = 1 }) => (
  <>
    <Lbl p={add(gp(F, F.w / 2, 0), [0, 40])} text={String(F.w)} o={o} />
    <Lbl p={add(gp(F, 0, F.h / 2), [-44, 0])} text={String(F.h)} o={o} />
  </>
);

/** The covered part as a shape (rounded box), with an outline. There is NO hole in the middle. */
const Covered: React.FC<{ F: Fx; o?: number; color?: string; outline?: number }> = ({ F, o = 1, color = GRN, outline = 1 }) =>
  o <= 0.01 ? null : (
    <g opacity={o}>
      <path d={roundD(F)} fill={color} fillOpacity={0.3} />
      {outline > 0 && <path d={roundD(F)} fill="none" stroke={color} strokeWidth={5} strokeOpacity={0.9 * outline} strokeLinejoin="round" />}
    </g>
  );

/** Green paint left by the coin along its centre path, up to distance d. */
const Paint: React.FC<{ F: Fx; pts: [number, number][]; d: number }> = ({ F, pts, d }) =>
  d < 0.01 ? null : <polyline points={poly(pathPoly(F, pts, d))} fill="none" stroke={GRN} strokeOpacity={0.3} strokeWidth={2 * F.r * F.u} strokeLinecap="round" strokeLinejoin="round" />;

/** The corner gaps (the tips the coin cannot reach): white, dashed outline; `glow` = amber pulse. */
const Gaps: React.FC<{ F: Fx; o?: number; glow?: number; which?: boolean[] }> = ({ F, o = 1, glow = 0, which = [true, true, true, true] }) =>
  o <= 0.01 ? null : (
    <g opacity={o}>
      {[0, 1, 2, 3].map((k) =>
        which[k] ? (
          <g key={k}>
            <path d={gapD(F, k)} fill="#fff" stroke={INK} strokeWidth={4} strokeDasharray="8 6" strokeLinejoin="round" />
            {glow > 0.01 && <path d={gapD(F, k)} fill={AMB} fillOpacity={0.75 * glow} stroke={AMB} strokeWidth={9 * glow} strokeLinejoin="round" />}
          </g>
        ) : null,
      )}
    </g>
  );

/** The coin: soft violet, dark violet outline, centre dot. */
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

/** Radius segment from the coin centre to its right edge, labelled. */
const RadLbl: React.FC<{ F: Fx; c: [number, number]; text: string; o?: number; big?: number }> = ({ F, c, text, o = 1, big = 0 }) =>
  o <= 0.01 ? null : (
    <g opacity={o}>
      <line x1={gp(F, ...c)[0]} y1={gp(F, ...c)[1]} x2={gp(F, c[0] + F.r, c[1])[0]} y2={gp(F, c[0] + F.r, c[1])[1]} stroke={VIO} strokeWidth={6 + 4 * big} />
      <Lbl p={add(gp(F, c[0] + F.r / 2, c[1]), [0, -34])} text={text} color={VIO} size={52 + 14 * big} />
    </g>
  );

const Arrow: React.FC<{ a: Pt; b: Pt; color?: string; w?: number }> = ({ a, b, color = VIO, w = 10 }) => {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const n = Math.hypot(dx, dy);
  const ux = dx / n;
  const uy = dy / n;
  const base: Pt = [b[0] - ux * 34, b[1] - uy * 34];
  return (
    <g>
      <line x1={a[0]} y1={a[1]} x2={base[0]} y2={base[1]} stroke={color} strokeWidth={w} strokeLinecap="round" />
      <polygon points={poly([b, [base[0] - uy * 20, base[1] + ux * 20], [base[0] + uy * 20, base[1] - ux * 20]])} fill={color} />
    </g>
  );
};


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

const CHOICES = ['36 - 4\\pi', '36 - \\pi', '32 + \\pi', '32 + 2\\pi', '32 + 4\\pi'];
const ChoiceGrid: React.FC<{ x?: number; y: number; start: number; only?: number; green?: number }> = ({ x = RX, y, start, only, green }) => {
  const f = useCurrentFrame();
  const items = CHOICES.map((c, i) => ({ c, i })).filter(({ i }) => only === undefined || i === only);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 1060, display: 'flex', flexWrap: 'wrap', gap: 18, ...fadeUp(f, start, 10) }}>
      {items.map(({ c, i }) => {
        const g = i === 2 && green !== undefined ? ease(f, green, 10) : 0;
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


const QuestionCard: React.FC<{ y: number; start?: number; hl: [number, number][]; variant?: boolean }> = ({ y, start = 0, hl, variant = false }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: RX, top: y, width: 1060, boxSizing: 'border-box', background: C.card, borderRadius: 30, padding: '24px 40px', fontSize: 44, fontWeight: 600, lineHeight: 1.4, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, start) }}>
      {variant ? (
        <>
          <Hi a={hl[0][0]} b={hl[0][1]}>A flat coin of radius 3 slides around the floor of a 10 by 8 box.</Hi> <Hi a={hl[1][0]} b={hl[1][1]}>What is the area of the part of the floor that it can cover?</Hi>
        </>
      ) : (
        <>
          <Hi a={hl[0][0]} b={hl[0][1]}>A flat coin of radius 1 slides around the floor of a 6 by 6 square box and never leaves the box.</Hi> <Hi a={hl[1][0]} b={hl[1][1]}>What is the area of the part of the floor that the coin can cover?</Hi>
        </>
      )}
    </div>
  );
};

const ZClip: React.FC = () => (
  <clipPath id="zc">
    <rect x={90} y={135} width={700} height={690} />
  </clipPath>
);

// ---------- scenes ----------
const bm = (F: Fx): [number, number] => [F.w / 2, F.r]; // coin resting on the bottom wall, middle

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const F = INTRO;
  const q = ease(f, at(scene, 0, 0.35), 10);
  return (
    <Stage>
      <SqFill F={F} />
      <SqLine F={F} />
      <Disc F={F} c={glide(F, f)} />
      {q > 0.01 && (
        <g opacity={q}>
          <circle cx={1350} cy={230} r={64} fill={VIO} />
          <text x={1350} y={236} fill="#fff" fontFamily={NUNITO} fontWeight={900} fontSize={92} textAnchor="middle" dominantBaseline="central">?</text>
        </g>
      )}
    </Stage>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const F = lerpFx(INTRO, OFF, ease(f, 6, 40));
  const c = glide(F, f);
  const lab = ease(f, at(scene, 1, 0.5), 10);
  const side = ease(f, at(scene, 2, 0.1), 10);
  const hl = (i: number): [number, number] => [at(scene, i, 0), at(scene, i, 0.97)];
  return (
    <>
      <Stage>
        <SqFill F={F} />
        <SqLine F={F} />
        <Disc F={F} c={c} />
        <RadLbl F={F} c={c} text="1" o={lab} big={pulse(f, at(scene, 1, 0.6), 40)} />
        <SideLabels F={F} o={side} />
      </Stage>
      <QuestionCard y={150} start={4} hl={[[at(scene, 1, 0), at(scene, 2, 0.97)], hl(3)]} />
      <ChoiceGrid y={600} start={at(scene, 3, 0.55)} />
    </>
  );
};

const ASK: [number, number][] = [[3, 3], [4.3, 3], [3, 3], [1.7, 1.7]];
const SPOT: [number, number] = [3.1, 1.9];
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const F = OFF;
  const L = cum(ASK)[3];
  const c0 = pathAt(ASK, L * lin(f, at(scene, 0, 0.05), at(scene, 0, 0.95)));
  const c1: [number, number] = [1.8 + 2.4 * lin(f, at(scene, 1, 0.1), at(scene, 1, 0.9)), 3.5];
  const c = f < at(scene, 1, 0) ? c0 : c1;
  const dist = Math.hypot(c[0] - SPOT[0], c[1] - SPOT[1]);
  const glow = f < at(scene, 1, 0) ? 0 : Math.min(1, Math.max(0, (F.r - dist) / 0.3));
  const sp = gp(F, ...SPOT);
  const spO = ease(f, at(scene, 1, 0.0), 10);
  return (
    <>
      <Stage>
        <SqFill F={F} />
        <SqLine F={F} />
        <circle cx={sp[0]} cy={sp[1]} r={14 + 12 * glow} fill={AMB} fillOpacity={0.25 + 0.75 * glow} stroke={AMB} strokeWidth={5} opacity={spO} />
        <Disc F={F} c={c} />
        <SideLabels F={F} />
      </Stage>
      <Chip y={190} start={at(scene, 0, 0.12)} end={at(scene, 1, 0.0)}>Along the walls</Chip>
      <Chip y={290} start={at(scene, 0, 0.4)} end={at(scene, 1, 0.0)}>Across the middle</Chip>
      <Chip y={390} start={at(scene, 0, 0.72)} end={at(scene, 1, 0.0)}>Into the corners</Chip>
      <Chip y={190} start={at(scene, 1, 0.1)} color={AMB}>Covered even once? It counts</Chip>
      <Chip y={330} start={at(scene, 1, 0.55)} color={GRN}>Goal: the area it can cover</Chip>
    </>
  );
};

const Try1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const F = OFF;
  return (
    <>
      <Stage>
        <SqFill F={F} />
        <SqLine F={F} />
        <Disc F={F} c={bm(F)} />
        <RadLbl F={F} c={bm(F)} text="1" />
        <SideLabels F={F} />
      </Stage>
      <div style={{ position: 'absolute', left: RX, top: 150, width: 1000, background: C.card, borderRadius: 26, padding: '16px 36px', fontSize: 42, fontWeight: 600, lineHeight: 1.35, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 0) }}>
        Radius 1 coin, 6 by 6 floor. What area can it cover?
      </div>
      <Countdown scene={scene} seconds={5} x={1330} y={610} tick={TICK} />
    </>
  );
};

// the coin's centre: sweeps the middle (line 1), then slides along all four walls (line 2)
const SWEEP: [number, number][] = [[3, 3], [4, 3], [4, 2], [2, 2], [2, 4], [4, 4], [5, 4], [5, 5], [1, 5], [1, 1], [5, 1], [5, 4]];
const SWC = cum(SWEEP);
const SolReach: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const F = lerpFx(OFF, TRUE, ease(f, 0, 14)); // true scale from here on
  const d = SWC[5] * lin(f, at(scene, 1, 0.05), at(scene, 1, 0.95)) + (SWC[SWC.length - 1] - SWC[5]) * lin(f, at(scene, 2, 0.05), at(scene, 2, 0.95));
  const c = pathAt(SWEEP, d);
  const grey = ease(f, at(scene, 0, 0.1), 12) * (1 - ease(f, at(scene, 3, 0.0), 12));
  const gap = ease(f, at(scene, 3, 0.1), 12);
  const gl = Math.max(pulse(f, at(scene, 3, 0.3), 40), pulse(f, at(scene, 3, 0.3) + 50, 40));
  return (
    <>
      <Stage>
        <SqFill F={F} />
        <polygon points={poly(boxPts(F))} fill="#dfe3ec" opacity={grey} />
        <Paint F={F} pts={SWEEP} d={d} />
        <path d={roundD(F)} fill="none" stroke={GRN} strokeWidth={5} strokeLinejoin="round" opacity={ease(f, at(scene, 3, 0.0), 12)} />
        <Gaps F={F} o={gap} glow={gl} />
        <SqLine F={F} />
        <Disc F={F} c={c} glow={pulse(f, at(scene, 1, 0.0), 40)} />
        <SideLabels F={F} />
      </Stage>
      <Chip y={180} start={at(scene, 0, 0.3)} end={at(scene, 1, 0.0)} color={C.muted}>Floor: to check</Chip>
      <Chip y={180} start={at(scene, 1, 0.2)} end={at(scene, 2, 0.0)} color={GRN}>Middle: covered</Chip>
      <Chip y={180} start={at(scene, 2, 0.2)} end={at(scene, 3, 0.0)} color={GRN}>Along a wall: covered up to the wall</Chip>
      <Chip y={180} start={at(scene, 3, 0.2)} color={AMB}>The four corner tips</Chip>
    </>
  );
};

const SolCorners: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const zt = ease(f, at(scene, 0, 0.35), 36) * (1 - ease(f, at(scene, 4, 0.66), 40));
  const F = lerpFx(TRUE, ZM, zt);
  const dx = 3 - 2 * ease(f, at(scene, 0, 0.05), 45);
  const quad = ease(f, at(scene, 2, 0.5), 16);
  const ghostD = ease(f, at(scene, 2, 0.0), 12);
  const lines1 = ease(f, at(scene, 1, 0.3), 10) * (1 - ease(f, at(scene, 2, 0.0), 8));
  const sqO = ease(f, at(scene, 2, 0.1), 10);
  const gapGl = pulse(f, at(scene, 4, 0.3), 40);
  const allO = ease(f, at(scene, 4, 0.66), 14);
  const ctr = gp(F, dx, 1);
  const cs = cornerCs(F);
  return (
    <>
      <Stage>
        <ZClip />
        <g clipPath={zt > 0.01 ? 'url(#zc)' : undefined}>
          <SqFill F={F} />
          <Covered F={F} o={allO} outline={0} />
          <path d={quadD(F, 0)} fill={GRN} fillOpacity={0.45 * quad} />
          <Gaps F={F} o={ease(f, at(scene, 4, 0.05), 10)} glow={gapGl} which={[true, false, false, false]} />
          <Gaps F={F} o={allO} glow={gapGl} which={[false, true, true, true]} />
          <path d={cornerSqD(F, 0)} fill="none" stroke={INK} strokeWidth={5} strokeDasharray="10 8" opacity={sqO} />
          <SqLine F={F} />
          <Disc F={F} c={[dx, 1]} o={1 - ghostD} />
          {cs.map((g, i) => (
            <Disc key={i} F={F} c={i === 0 ? [dx, 1] : g} ghost o={ghostD * (i === 0 ? 1 : allO)} />
          ))}
          <g opacity={lines1}>
            <line x1={ctr[0]} y1={ctr[1]} x2={gp(F, dx, 0)[0]} y2={gp(F, dx, 0)[1]} stroke={VIO} strokeWidth={6} strokeDasharray="10 8" />
            <line x1={ctr[0]} y1={ctr[1]} x2={gp(F, 0, 1)[0]} y2={gp(F, 0, 1)[1]} stroke={VIO} strokeWidth={6} strokeDasharray="10 8" />
            <Lbl p={add(gp(F, 1, 0.5), [34, 0])} text="1" color={VIO} />
            <Lbl p={add(gp(F, 0.5, 1), [0, -30])} text="1" color={VIO} />
          </g>
        </g>
      </Stage>
      <Chip y={180} start={at(scene, 2, 0.12)} end={at(scene, 3, 0.0)}>1 by 1 corner square</Chip>
      <Chip y={310} start={at(scene, 2, 0.55)} end={at(scene, 3, 0.0)} color={GRN}>The coin covers a quarter circle</Chip>
      <Row y={170} start={at(scene, 3, 0.2)} tex="\pi \times 1 \times 1 = \pi" />
      <Row y={270} start={at(scene, 3, 0.62)} tex="\text{quarter} = \dfrac{\pi}{4}" />
      <Row y={400} start={at(scene, 4, 0.05)} tex="\text{corner square} = 1" />
      <Row y={500} start={at(scene, 4, 0.3)} tex="\text{gap} = 1 - \dfrac{\pi}{4}" />
      <Row y={640} start={at(scene, 4, 0.62)} tex="4 \times \left(1 - \dfrac{\pi}{4}\right) = 4 - \pi" />
    </>
  );
};

const SolSubtract: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const F = TRUE;
  const end = at(scene, 3, 0.93);
  const gl = pulse(f, at(scene, 1, 0.1), 40);
  return (
    <>
      <Stage>
        <SqFill F={F} />
        <Covered F={F} />
        <Gaps F={F} glow={gl} />
        <SqLine F={F} />
        <SideLabels F={F} />
      </Stage>
      <Row y={170} start={at(scene, 0, 0.35)} tex="6 \times 6 = 36" />
      <Row y={280} start={at(scene, 1, 0.3)} tex="36 - (4 - \pi)" />
      <Chip x={1330} y={290} start={at(scene, 1, 0.7)} color={OK}>gives back π</Chip>
      <Row y={390} start={at(scene, 2, 0.3)} end={at(scene, 3, 0.0)} tex="= 36 - 4 + \pi" />
      <Row y={390} start={at(scene, 3, 0.2)} tex="= 32 + \pi" color={OK} />
      <ChoiceGrid y={650} start={at(scene, 3, 0.0)} green={end} />
      <Confetti x={1500} y={450} start={end} seed={7} />
      <AnswerPill x={1100} y={475} start={end} tex="32 + \pi" letter="C" />
    </>
  );
};

const STR: [number, number, number, number, boolean][] = [[1, 0, 5, 1, false], [5, 1, 6, 5, true], [1, 5, 5, 6, false], [0, 1, 1, 5, true]];
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const F = TRUE;
  const T: Pt = [1650, 400];
  const R = F.r * F.u;
  const slide = ease(f, at(scene, 4, 0.5), 44);
  const ringO = ease(f, at(scene, 4, 0.3), 12);
  const guide = ease(f, at(scene, 1, 0.1), 12);
  const mid = ease(f, at(scene, 2, 0.15), 12);
  const dim = ease(f, at(scene, 1, 0.3), 10);
  const g = (x: number, y: number) => gp(F, x, y);
  return (
    <>
      <Stage>
        <SqFill F={F} />
        <Covered F={F} o={ease(f, 2, 14) * (1 - ease(f, at(scene, 1, 0.1), 12))} />
        <g stroke={INK} strokeWidth={4} strokeDasharray="12 9" opacity={0.7 * guide}>
          <line x1={g(1, 0)[0]} y1={g(1, 0)[1]} x2={g(1, 6)[0]} y2={g(1, 6)[1]} />
          <line x1={g(5, 0)[0]} y1={g(5, 0)[1]} x2={g(5, 6)[0]} y2={g(5, 6)[1]} />
          <line x1={g(0, 1)[0]} y1={g(0, 1)[1]} x2={g(6, 1)[0]} y2={g(6, 1)[1]} />
          <line x1={g(0, 5)[0]} y1={g(0, 5)[1]} x2={g(6, 5)[0]} y2={g(6, 5)[1]} />
        </g>
        <polygon points={poly([g(1, 1), g(5, 1), g(5, 5), g(1, 5)])} fill={BLU} fillOpacity={0.3 * mid} stroke={BLU} strokeWidth={5} strokeOpacity={mid} />
        {STR.map(([x1, y1, x2, y2], i) => (
          <polygon key={i} points={poly([g(x1, y1), g(x2, y1), g(x2, y2), g(x1, y2)])} fill={TEAL} fillOpacity={0.32 * ease(f, at(scene, 3, 0.1 + 0.12 * i), 12)} stroke={TEAL} strokeWidth={5} strokeOpacity={ease(f, at(scene, 3, 0.1 + 0.12 * i), 12)} />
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
        <SqLine F={F} o={0.5} />
        <Dim a={g(0, -0.45)} b={g(1, -0.45)} label="1" off={[0, 40]} o={dim} size={46} />
        <Dim a={g(1, -0.45)} b={g(5, -0.45)} label="4" off={[0, 40]} o={dim} size={46} />
        <Dim a={g(5, -0.45)} b={g(6, -0.45)} label="1" off={[0, 40]} o={dim} size={46} />
        <Lbl p={g(3, 3)} text="16" size={72} o={ease(f, at(scene, 2, 0.6), 10)} />
        {STR.map(([x1, y1, x2, y2, vert], i) => (
          <Lbl key={i} p={g((x1 + x2) / 2, (y1 + y2) / 2)} text="4 × 1" size={50} rot={vert ? -90 : 0} o={ease(f, at(scene, 3, 0.2 + 0.12 * i), 10)} />
        ))}
      </Stage>
      <Chip y={180} start={at(scene, 0, 0.35)} end={at(scene, 1, 0.0)} color={GRN}>Cut the covered part into pieces</Chip>
      <Row y={180} start={at(scene, 1, 0.3)} end={at(scene, 2, 0.0)} tex="6 - 1 - 1 = 4" />
      <Row y={180} start={at(scene, 2, 0.45)} end={at(scene, 6, 0.0)} tex="4 \times 4 = 16" />
      <Row y={290} start={at(scene, 3, 0.45)} end={at(scene, 6, 0.0)} tex="4 \times (4 \times 1) = 16" />
      <Row y={400} start={at(scene, 4, 0.6)} end={at(scene, 6, 0.0)} tex="4 \times \dfrac{\pi}{4} = \pi" />
      <Row y={540} start={at(scene, 5, 0.15)} end={at(scene, 6, 0.0)} tex="16 + 16 + \pi" />
      <Row y={650} start={at(scene, 5, 0.55)} end={at(scene, 6, 0.0)} tex="= 32 + \pi" color={OK} />
      <Chip y={180} start={at(scene, 6, 0.3)} color={BLU} size={46}>Rectangles + circle pieces</Chip>
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const F = TRUE;
  const sec = (a: number, b: number) => ease(f, at(scene, a, 0.0), 10) * (1 - ease(f, at(scene, b, 0.0), 10));
  const sA = sec(0, 2);
  const sB = sec(2, 4);
  const sD = sec(4, 5);
  const sE = sec(5, 6);
  const sF = ease(f, at(scene, 6, 0.0), 10);
  const cs = cornerCs(F);
  const g3 = ease(f, at(scene, 3, 0.0), 12);
  const full = (o: number, a: number) =>
    cs.map((c, i) => <circle key={i} cx={gp(F, ...c)[0]} cy={gp(F, ...c)[1]} r={F.r * F.u} fill={RED} fillOpacity={a * o} stroke={RED} strokeWidth={6} strokeOpacity={o} />);
  return (
    <>
      <Stage>
        <SqFill F={F} />
        <Covered F={F} o={0.7} outline={0} />
        {full(sA, 0.35)}
        {[0, 1, 2, 3].map((k) => (
          <path key={'sq' + k} d={cornerSqD(F, k)} fill="none" stroke={INK} strokeWidth={5} strokeDasharray="10 8" opacity={sA * ease(f, at(scene, 1, 0.0), 10)} />
        ))}
        <Gaps F={F} o={sA * ease(f, at(scene, 1, 0.0), 10)} glow={pulse(f, at(scene, 1, 0.45), 40)} />
        {[0, 1, 2, 3].map((k) => (
          <g key={'b' + k} opacity={sB}>
            <path d={quadD(F, k)} fill={RED} fillOpacity={0.5 * (1 - g3)} stroke={RED} strokeWidth={4} strokeOpacity={1 - g3} />
            <path d={quadD(F, k)} fill={GRN} fillOpacity={0.55 * g3} stroke={GRN} strokeWidth={5} strokeOpacity={g3} />
          </g>
        ))}
        {[0, 1, 2, 3].map((k) => (
          <path key={'d' + k} d={halfD(F, k)} fill={RED} fillOpacity={0.4 * sD} stroke={RED} strokeWidth={6} strokeOpacity={sD} />
        ))}
        {full(sE, 0.35)}
        <polygon points={poly(boxPts(F))} fill="none" stroke={INK} strokeWidth={9} strokeDasharray="22 12" opacity={sF} />
        <SqLine F={F} />
        <SideLabels F={F} />
      </Stage>
      <TrapCard y={170} start={0} end={at(scene, 2, 0.0)} letter="A" tex="36 - 4\pi" />
      <Chip y={335} start={at(scene, 0, 0.45)} end={at(scene, 2, 0.0)} color={RED}>A whole coin off at every corner</Chip>
      <Row y={440} start={at(scene, 1, 0.3)} end={at(scene, 2, 0.0)} tex="\pi > 1" color={RED} />
      <Chip y={560} start={at(scene, 1, 0.7)} end={at(scene, 2, 0.0)} color={AMB}>The gap is only the tip</Chip>
      <TrapCard y={170} start={at(scene, 2, 0.0)} end={at(scene, 4, 0.0)} letter="B" tex="36 - \pi" />
      <Chip y={335} start={at(scene, 2, 0.4)} end={at(scene, 3, 0.0)} color={RED}>Takes off one coin</Chip>
      <Chip y={335} start={at(scene, 3, 0.05)} end={at(scene, 4, 0.0)} color={RED}>Same as 4 quarter circles</Chip>
      <Chip y={450} start={at(scene, 3, 0.55)} end={at(scene, 4, 0.0)} color={GRN}>But the coin DOES cover them</Chip>
      <TrapCard y={170} start={at(scene, 4, 0.0)} end={at(scene, 5, 0.0)} letter="D" tex="32 + 2\pi" />
      <Chip y={335} start={at(scene, 4, 0.4)} end={at(scene, 5, 0.0)} color={RED}>A half circle at each corner</Chip>
      <TrapCard y={170} start={at(scene, 5, 0.0)} end={at(scene, 6, 0.0)} letter="E" tex="32 + 4\pi" />
      <Chip y={335} start={at(scene, 5, 0.4)} end={at(scene, 6, 0.0)} color={RED}>A full circle at each corner</Chip>
      <Row y={180} start={at(scene, 6, 0.2)} tex="2\pi > 6" color={RED} />
      <Row y={290} start={at(scene, 6, 0.5)} tex="32 + 2\pi > 36" color={RED} />
      <Row y={400} start={at(scene, 6, 0.62)} tex="32 + 4\pi > 36" color={RED} />
      <Chip y={530} start={at(scene, 6, 0.75)} color={RED}>D and E: bigger than the whole floor</Chip>
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const F = VARX;
  return (
    <>
      <Stage>
        <g opacity={ease(f, 0, 14)}>
          <SqFill F={F} />
          <SqLine F={F} />
          <Disc F={F} c={bm(F)} />
          <RadLbl F={F} c={bm(F)} text="3" />
          <SideLabels F={F} />
        </g>
      </Stage>
      <QuestionCard y={170} variant start={at(scene, 0, 0.35)} hl={[[at(scene, 0, 0.35), at(scene, 0, 0.98)], [at(scene, 1, 0.0), at(scene, 1, 0.98)]]} />
    </>
  );
};

const Try2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const F = VARX;
  return (
    <>
      <Stage>
        <SqFill F={F} />
        <SqLine F={F} />
        <Disc F={F} c={bm(F)} />
        <RadLbl F={F} c={bm(F)} text="3" />
        <SideLabels F={F} />
      </Stage>
      <div style={{ position: 'absolute', left: RX, top: 150, width: 1000, background: C.card, borderRadius: 26, padding: '16px 36px', fontSize: 42, fontWeight: 600, lineHeight: 1.35, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 0) }}>
        Radius 3 coin, 10 by 8 floor. What area can it cover?
      </div>
      <Countdown scene={scene} seconds={5} x={1330} y={610} tick={TICK} />
    </>
  );
};

const VAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const zt = ease(f, at(scene, 0, 0.08), 30) * (1 - ease(f, at(scene, 1, 0.0), 30));
  const F = lerpFx(lerpFx(VARX, VAR, ease(f, 0, 14)), ZV, zt);
  const T: Pt = [1700, 470];
  const sq = ease(f, at(scene, 0, 0.25), 10);
  const allO = ease(f, at(scene, 1, 0.0), 14);
  const qO = (k: number) => Math.max(k === 0 ? ease(f, at(scene, 0, 0.7), 12) : 0, ease(f, at(scene, 1, 0.35), 10)) * (1 - ease(f, at(scene, 3, 0.0), 12));
  const slide = ease(f, at(scene, 1, 0.55), 44);
  const gl = pulse(f, at(scene, 1, 0.15), 40);
  const cx = 5 - 2 * ease(f, at(scene, 0, 0.15), 40);
  const dimO = sq * (1 - ease(f, at(scene, 1, 0.0), 8));
  const end = at(scene, 4, 0.93);
  const fo = 1 - ease(f, at(scene, 3, 0.0), 12);
  return (
    <>
      <Stage>
        <ZClip />
        <g clipPath={zt > 0.01 ? 'url(#zc)' : undefined}>
          <SqFill F={F} />
          <Covered F={F} o={allO} outline={0} />
          <Gaps F={F} o={sq} glow={gl} which={[true, false, false, false]} />
          <Gaps F={F} o={allO} glow={gl} which={[false, true, true, true]} />
          <path d={cornerSqD(F, 0)} fill="none" stroke={INK} strokeWidth={5} strokeDasharray="10 8" opacity={sq} />
          <SqLine F={F} />
          <Disc F={F} c={[cx, F.r]} o={1 - allO} />
          {[0, 1, 2, 3].map((k) => {
            const c = corner(F, k);
            const tr = `translate(${(T[0] - c.C[0]) * slide} ${(T[1] - c.C[1]) * slide})`;
            return (
              <g key={k}>
                <path d={quadD(F, k)} fill="none" stroke={INK} strokeWidth={3} strokeDasharray="6 6" opacity={0.5 * qO(k) * slide} />
                <path d={quadD(F, k)} fill={GRN} fillOpacity={0.45} stroke={GRN} strokeWidth={5} transform={tr} opacity={qO(k)} />
              </g>
            );
          })}
          <circle cx={T[0]} cy={T[1]} r={F.r * F.u} fill="none" stroke={INK} strokeWidth={4} strokeDasharray="8 8" opacity={ease(f, at(scene, 1, 0.45), 12) * (1 - slide) * fo} />
          <Lbl p={T} text="9π" size={64} color={VIO} o={ease(f, at(scene, 1, 0.9), 10) * fo} />
          <Dim a={gp(F, 0, -0.45)} b={gp(F, 3, -0.45)} label="3" off={[0, 40]} o={dimO} size={50} />
          <Dim a={gp(F, -0.45, 0)} b={gp(F, -0.45, 3)} label="3" off={[-40, 0]} o={dimO} size={50} />
        </g>
        <SideLabels F={F} o={1 - zt} />
      </Stage>
      <Row y={180} start={at(scene, 0, 0.45)} end={at(scene, 1, 0.0)} tex="3 \times 3 = 9" />
      <Row y={180} start={at(scene, 1, 0.2)} end={at(scene, 3, 0.0)} tex="4 \times 9 = 36" />
      <Row y={290} start={at(scene, 1, 0.75)} end={at(scene, 3, 0.0)} tex="\pi \times 3 \times 3 = 9\pi" />
      <Row y={400} start={at(scene, 2, 0.4)} end={at(scene, 3, 0.0)} tex="36 - 9\pi" />
      <Row y={180} start={at(scene, 3, 0.2)} tex="10 \times 8 = 80" />
      <Row y={290} start={at(scene, 3, 0.62)} tex="80 - 36 + 9\pi" />
      <Row y={400} start={at(scene, 4, 0.15)} tex="= 44 + 9\pi" color={OK} />
      <Confetti x={1400} y={700} start={end} seed={11} />
      <AnswerPill x={1100} y={540} start={end} tex="44 + 9\pi" />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const F = TRUE;
  const o = ease(f, at(scene, 0, 0.0), 14);
  const gl = pulse(f, at(scene, 0, 0.6), 44);
  return (
    <>
      <Stage>
        <g opacity={o}>
          <SqFill F={F} />
          <Covered F={F} />
          <Gaps F={F} glow={gl} />
          <SqLine F={F} />
          <SideLabels F={F} />
        </g>
      </Stage>
      <Chip y={190} start={at(scene, 0, 0.3)} color={GRN} size={50}>The coin covers all but the tips</Chip>
      <div style={{ position: 'absolute', left: RX, top: 330, width: 1000, background: C.card, borderRadius: 30, padding: '30px 46px', boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, at(scene, 1, 0.1)) }}>
        <div style={{ fontSize: 60, fontWeight: 900, lineHeight: 1.3 }}>
          Gap = square <span style={{ color: RED }}>−</span> quarter circle
        </div>
      </div>
      <SignOff start={at(scene, 2, 0.1)} text="Watch the corners!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-reach': SolReach,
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
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`, poster.jpg): the box from above, an off-scale coin mid-floor with a wavy trail. No shading, no gaps, no answer.
export const Thumb: React.FC = () => {
  const T: Fx = { ox: 64, oy: 570, u: 82, w: 6, h: 6, r: 1.7 };
  const m: [number, number] = [3.4, 3];
  const c = gp(T, ...m);
  const trail: Pt[] = Array.from({ length: 29 }, (_, i) => gp(T, 0.9 + (i / 28) * 1.1 * 2, 4.7 - (i / 28) * 1.7 + 0.45 * Math.sin((i / 28) * 9)));
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['What’s', <span key="m" style={{ color: RED }}>Covered?</span>]}>
      <svg viewBox="0 0 700 640" style={{ width: '100%', height: '100%' }}>
        <SqFill F={T} />
        <SqLine F={T} />
        <polyline points={poly(trail)} fill="none" stroke={VIO} strokeWidth={9} strokeLinecap="round" strokeDasharray="4 18" opacity={0.7} />
        <Disc F={T} c={m} />
        <line x1={c[0]} y1={c[1]} x2={gp(T, m[0] + T.r, m[1])[0]} y2={c[1]} stroke={VIO} strokeWidth={6} />
        <Lbl p={add(c, [70, -32])} text="1" color={VIO} size={52} />
        <SideLabels F={T} />
      </svg>
    </ThumbFrame>
  );
};
