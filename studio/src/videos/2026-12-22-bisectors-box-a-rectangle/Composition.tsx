import { staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, fadeUp, pop } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, at, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { NUNITO } from '../../lib/fonts';
import { Poly, Stage, type Pt } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Confetti, Mark, Text } from '../../lib/ui';
import { Audio, Sequence } from 'remotion';

export const SLUG = '2026-12-22-bisectors-box-a-rectangle';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const ON = -1000; // "already on screen"
const PANEL = 1240;

const mid = (a: Pt, b: Pt): Pt => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
const add = (a: Pt, d: Pt, k = 1): Pt => [a[0] + d[0] * k, a[1] + d[1] * k];
const lerp = (a: Pt, b: Pt, t: number): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const unit = (a: Pt, b: Pt): Pt => {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  return [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
};

// ---------- drawing helpers ----------
const Lbl: React.FC<{ p: Pt; text: string; color?: string; size?: number; opacity?: number; anchor?: 'middle' | 'start' | 'end' }> = ({ p, text, color = C.ink, size = 48, opacity = 1, anchor = 'middle' }) =>
  opacity <= 0 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={opacity} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor={anchor} dominantBaseline="middle" paintOrder="stroke" stroke={C.bg} strokeWidth={9} strokeLinejoin="round">
      {text}
    </text>
  );

const Seg: React.FC<{ a: Pt; b: Pt; color: string; width?: number; p?: number; dash?: string; opacity?: number }> = ({ a, b, color, width = 8, p = 1, dash, opacity = 1 }) =>
  p <= 0 || opacity <= 0 ? null : (
    <line x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * p} y2={a[1] + (b[1] - a[1]) * p} stroke={color} strokeWidth={width} strokeLinecap="round" strokeDasharray={dash} opacity={opacity} />
  );

const Dot: React.FC<{ p: Pt; color: string; r?: number; opacity?: number }> = ({ p, color, r = 13, opacity = 1 }) =>
  opacity <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r} fill={color} stroke={C.bg} strokeWidth={4} opacity={opacity} />;

const RightMark: React.FC<{ v: Pt; a: Pt; b: Pt; size?: number; color?: string; opacity: number }> = ({ v, a, b, size = 28, color = C.red, opacity }) => {
  if (opacity <= 0) return null;
  const ua = unit(v, a);
  const ub = unit(v, b);
  const p1 = add(v, ua, size);
  const p3 = add(v, ub, size);
  const p2 = add(p1, ub, size);
  return <path d={`M ${p1.join(' ')} L ${p2.join(' ')} L ${p3.join(' ')}`} stroke={color} strokeWidth={6} fill="none" opacity={opacity} />;
};

/** Parallel marks (>>) at the middle of segment a-b. */
const Chevrons: React.FC<{ a: Pt; b: Pt; color: string; opacity: number }> = ({ a, b, color, opacity }) => {
  if (opacity <= 0) return null;
  const u = unit(a, b);
  const n: Pt = [-u[1], u[0]];
  const c = mid(a, b);
  return (
    <g opacity={opacity} stroke={color} strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round">
      {[-14, 14].map((o) => {
        const t = add(c, u, o);
        const tip = add(t, u, 6);
        const l1 = add(add(t, u, -14), n, 18);
        const l2 = add(add(t, u, -14), n, -18);
        return <path key={o} d={`M ${l1.join(' ')} L ${tip.join(' ')} L ${l2.join(' ')}`} />;
      })}
    </g>
  );
};

/** Equal-length ticks across segment a-b (n = 1 or 2). */
const Ticks: React.FC<{ a: Pt; b: Pt; n: number; color: string; opacity: number }> = ({ a, b, n, color, opacity }) => {
  if (opacity <= 0) return null;
  const u = unit(a, b);
  const nn: Pt = [-u[1], u[0]];
  const c = mid(a, b);
  return (
    <g opacity={opacity} stroke={color} strokeWidth={6} strokeLinecap="round">
      {Array.from({ length: n }, (_, i) => {
        const o = (i - (n - 1) / 2) * 16;
        const t = add(c, u, o);
        const p1 = add(t, nn, 16);
        const p2 = add(t, nn, -16);
        return <line key={i} x1={p1[0]} y1={p1[1]} x2={p2[0]} y2={p2[1]} />;
      })}
    </g>
  );
};

/** Arc at vertex v between directions toward a and b (screen coords), radius r. */
const Arc: React.FC<{ v: Pt; a: Pt; b: Pt; r: number; color: string; width?: number; opacity: number; tick?: boolean }> = ({ v, a, b, r, color, width = 7, opacity, tick }) => {
  if (opacity <= 0) return null;
  const ua = unit(v, a);
  const ub = unit(v, b);
  const p1 = add(v, ua, r);
  const p2 = add(v, ub, r);
  const cross = ua[0] * ub[1] - ua[1] * ub[0];
  const um = unit([0, 0], [ua[0] + ub[0], ua[1] + ub[1]]);
  const t1 = add(v, um, r - 12);
  const t2 = add(v, um, r + 12);
  return (
    <g opacity={opacity} stroke={color} strokeWidth={width} fill="none" strokeLinecap="round">
      <path d={`M ${p1.join(' ')} A ${r} ${r} 0 0 ${cross > 0 ? 1 : 0} ${p2.join(' ')}`} />
      {tick && <line x1={t1[0]} y1={t1[1]} x2={t2[0]} y2={t2[1]} />}
    </g>
  );
};

/** Shaded wedge at v between directions toward a and b. */
const Wedge: React.FC<{ v: Pt; a: Pt; b: Pt; r: number; color: string; opacity: number }> = ({ v, a, b, r, color, opacity }) => {
  if (opacity <= 0) return null;
  const p1 = add(v, unit(v, a), r);
  const p2 = add(v, unit(v, b), r);
  const cross = unit(v, a)[0] * unit(v, b)[1] - unit(v, a)[1] * unit(v, b)[0];
  return <path d={`M ${v.join(' ')} L ${p1.join(' ')} A ${r} ${r} 0 0 ${cross > 0 ? 1 : 0} ${p2.join(' ')} Z`} fill={color} opacity={opacity} />;
};

/** Horizontal bracket from a to b (same y) with a centred label; the line leaves a gap round the label. */
const Bracket: React.FC<{ a: Pt; b: Pt; color: string; label: string; start: number; size?: number }> = ({ a, b, color, label, start, size = 46 }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 16);
  if (p <= 0) return null;
  const x2 = a[0] + (b[0] - a[0]) * p;
  const c = (a[0] + b[0]) / 2;
  const half = label.length * size * 0.29 + 16;
  const show = ease(f, start + 8, 10);
  const e1 = Math.min(x2, c - half);
  return (
    <g>
      <line x1={a[0]} y1={a[1]} x2={show > 0 ? e1 : x2} y2={a[1]} stroke={color} strokeWidth={7} strokeLinecap="round" />
      {show > 0 && x2 > c + half && <line x1={c + half} y1={a[1]} x2={x2} y2={a[1]} stroke={color} strokeWidth={7} strokeLinecap="round" />}
      <line x1={a[0]} y1={a[1] - 14} x2={a[0]} y2={a[1] + 14} stroke={color} strokeWidth={7} strokeLinecap="round" />
      <line x1={x2} y1={a[1] - 14} x2={x2} y2={a[1] + 14} stroke={color} strokeWidth={7} strokeLinecap="round" opacity={p} />
      <Lbl p={[c, a[1]]} text={label} color={color} size={size} opacity={show} />
    </g>
  );
};

// ---------- layout pieces ----------
const Eq: React.FC<{ y: number; tex: string; start: number; x?: number; size?: number; color?: string; opacity?: number }> = ({ y, tex, start, x = PANEL, size = 52, color = C.ink, opacity = 1 }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...s, opacity: (s.opacity as number) * opacity }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Card: React.FC<{ y: number; start: number; children: React.ReactNode; color?: string; x?: number; w?: number; h?: number; opacity?: number }> = ({ y, start, children, color = C.violet, x = PANEL, w = 880, h, opacity = 1 }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: C.card, border: `5px solid ${color}`, borderRadius: 26, padding: '12px 28px', display: 'flex', alignItems: 'center', fontSize: 44, fontWeight: 800, boxShadow: '0 8px 28px rgba(30,40,80,0.07)', ...s, opacity: (s.opacity as number) * opacity }}>
      {children}
    </div>
  );
};

const AnswerBadge: React.FC<{ x: number; y: number; tex: string; start: number }> = ({ x, y, tex, start }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  return (
    <>
      <Sequence from={start} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
      {s > 0 && (
        <div style={{ position: 'absolute', left: x - 235, top: y - 65, width: 470, height: 130, borderRadius: 65, background: C.green, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
          <div style={{ whiteSpace: 'nowrap' }}><Tex tex={tex} size={70} color="#fff" /></div>
        </div>
      )}
    </>
  );
};

// ---------- geometry (maths coordinates, y up) ----------
const S3 = Math.sqrt(3);
type K = 'A' | 'B' | 'C' | 'D' | 'R' | 'P' | 'S' | 'Q' | 'E' | 'G' | 'H';
type G = Record<K, Pt> & { ab: number; bc: number };
const geo = (ab: number, bc: number): G => {
  const u60: Pt = [0.5, S3 / 2];
  const d: Pt = [-0.5, -S3 / 2];
  const A: Pt = [0, 0];
  const C: Pt = [ab - bc / 2, (bc * S3) / 2];
  return {
    ab, bc, A, B: [ab, 0], C, D: [-bc / 2, (bc * S3) / 2],
    R: add(A, u60, bc / 2), P: add(A, u60, ab / 2), S: add(C, d, bc / 2), Q: add(C, d, ab / 2),
    E: add(A, u60, bc), G: add(C, d, bc), H: [C[0], 0],
  };
};
const mk = (ox: number, oy: number, u: number) => (p: Pt): Pt => [ox + p[0] * u, oy - p[1] * u];
const GM = geo(10, 6);
const M = mk(380, 740, 80);
const GV = geo(14, 8);
const MV = mk(372, 712, 58);
const MQ = mk(940, 640, 60);
const scr = (g: G, m: (p: Pt) => Pt) => {
  const o = {} as Record<K, Pt>;
  (['A', 'B', 'C', 'D', 'R', 'P', 'S', 'Q', 'E', 'G', 'H'] as K[]).forEach((k) => (o[k] = m(g[k])));
  return o;
};
const SM = scr(GM, M);
const SV = scr(GV, MV);
const SQ = scr(GM, MQ);
const scale = (m: (p: Pt) => Pt) => Math.abs(m([1, 0])[0] - m([0, 0])[0]) / 80;
const ang = (v: Pt, deg: number, r: number): Pt => [v[0] + r * Math.cos((deg * Math.PI) / 180), v[1] - r * Math.sin((deg * Math.PI) / 180)];
const CORN: Record<'A' | 'B' | 'C' | 'D', [number, number]> = { A: [0, 120], B: [120, 180], C: [180, 300], D: [-60, 0] };
const BISDEG = { A: 60, B: 150, C: 240, D: -30 };
const GREEN_FILL = '#0cc281';
const alongLbl = (a: Pt, b: Pt, t: number, off: number): Pt => {
  const u = unit(a, b);
  const c = lerp(a, b, t);
  return add(c, [u[1], -u[0]], off);
};

/** Arc at v between maths angles a1 and a2 (degrees), radius r. */
const ArcD: React.FC<{ v: Pt; a1: number; a2: number; r: number; color: string; width?: number; opacity?: number; tick?: boolean }> = ({ v, a1, a2, r, color, width = 7, opacity = 1, tick }) => {
  if (opacity <= 0) return null;
  const p1 = ang(v, a1, r);
  const p2 = ang(v, a2, r);
  const mdeg = (a1 + a2) / 2;
  const t1 = ang(v, mdeg, r - 11);
  const t2 = ang(v, mdeg, r + 11);
  return (
    <g opacity={opacity} stroke={color} strokeWidth={width} fill="none" strokeLinecap="round">
      <path d={`M ${p1.join(' ')} A ${r} ${r} 0 0 ${a2 > a1 ? 0 : 1} ${p2.join(' ')}`} />
      {tick && <line x1={t1[0]} y1={t1[1]} x2={t2[0]} y2={t2[1]} />}
    </g>
  );
};

// ---------- the figure ----------
type FigP = {
  g: G;
  m: (p: Pt) => Pt;
  par?: number; // parallelogram outline starts drawing
  lab?: number; // A B C D
  sides?: number; // 10, 6, 60°
  hideTen?: boolean;
  tenOff?: number;
  tenDx?: number;
  bis?: Partial<Record<'A' | 'B' | 'C' | 'D', number>>;
  bisTo?: Partial<Record<'A' | 'B' | 'C' | 'D', Pt>>; // maths end points
  rect?: number;
  rectOp?: number;
  pq?: number; // R P S Q letters + dots
  pulse?: number;
  halves?: number;
  dim?: number; // 0..1 fade for the non-essential labels
  children?: React.ReactNode;
};
const ALLB = { A: ON, B: ON, C: ON, D: ON };
const BIS_END: Record<'A' | 'B' | 'C' | 'D', K> = { A: 'P', B: 'P', C: 'Q', D: 'Q' };

const Fig: React.FC<FigP> = ({ g, m, par = ON, lab = ON, sides = ON, hideTen, tenOff = 62, tenDx = 0, bis = ALLB, bisTo = {}, rect = ON, rectOp = 0.35, pq, pulse, halves, dim = 1, children }) => {
  const f = useCurrentFrame();
  const s = scr(g, m);
  const k = Math.max(0.75, scale(m));
  const sz = Math.round(48 * Math.max(0.85, k));
  return (
    <g>
      {rect !== undefined && ease(f, rect, 16) > 0 && (
        <Poly pts={[s.R, s.P, s.S, s.Q]} color={GREEN_FILL} fill={GREEN_FILL} fillOpacity={rectOp} width={8} progress={ease(f, rect, 16)} />
      )}
      {pulse !== undefined && f > pulse && f < pulse + 70 && (
        <Poly pts={[s.R, s.P, s.S, s.Q]} color={GREEN_FILL} width={22} opacity={0.55 * Math.abs(Math.sin((f - pulse) / 11))} />
      )}
      <Poly pts={[s.A, s.B, s.C, s.D]} color={C.ink} width={8} progress={ease(f, par, 22)} />
      {(['A', 'B', 'C', 'D'] as const).map((c) => {
        const st = bis[c];
        if (st === undefined) return null;
        const to = bisTo[c] ? m(bisTo[c]!) : s[BIS_END[c]];
        return <Seg key={c} a={s[c]} b={to} color={C.violet} width={9} p={ease(f, st, 24)} />;
      })}
      {halves !== undefined &&
        (['A', 'B', 'C', 'D'] as const).map((c, i) => {
          const [lo, hi] = CORN[c];
          const mid2 = BISDEG[c];
          const r = (c === 'A' || c === 'C' ? 64 : 76) * k;
          return (
            <g key={c}>
              <ArcD v={s[c]} a1={lo} a2={mid2} r={r} color={C.green} width={8} tick opacity={ease(f, halves + i * 5, 10)} />
              <ArcD v={s[c]} a1={mid2} a2={hi} r={r} color={C.green} width={8} tick opacity={ease(f, halves + i * 5, 10)} />
            </g>
          );
        })}
      <g opacity={dim}>
        <Lbl p={add(s.A, [-46 * k, 34 * k])} text="A" size={sz} opacity={ease(f, lab, 10)} />
        <Lbl p={add(s.B, [46 * k, 34 * k])} text="B" size={sz} opacity={ease(f, lab, 10)} />
        <Lbl p={add(s.C, [40 * k, -34 * k])} text="C" size={sz} opacity={ease(f, lab, 10)} />
        <Lbl p={add(s.D, [-40 * k, -34 * k])} text="D" size={sz} opacity={ease(f, lab, 10)} />
        {!hideTen && <Lbl p={add(mid(s.A, s.B), [tenDx * k, tenOff * k])} text={String(g.ab)} size={sz} opacity={ease(f, sides, 10)} />}
        <Lbl p={add(mid(s.A, s.D), [-44 * k, 26 * k])} text={String(g.bc)} size={sz} opacity={ease(f, sides, 10)} />
        <Lbl p={add(mid(s.B, s.C), [46 * k, -22 * k])} text={String(g.bc)} size={sz} opacity={ease(f, sides, 10)} />
        <ArcD v={s.B} a1={120} a2={180} r={52 * k} color={C.muted} width={6} opacity={ease(f, sides, 10)} />
        <Lbl p={add(s.B, [100 * k, -52 * k])} text="60°" size={sz} color={C.muted} opacity={ease(f, sides, 10)} />
      </g>
      {pq !== undefined && (
        <>
          {(['R', 'P', 'S', 'Q'] as const).map((c, i) => (
            <Dot key={c} p={s[c]} color={C.green} r={13} opacity={ease(f, pq + i * 5, 8)} />
          ))}
          <Lbl p={ang(s.R, 108, 50 * k)} text="R" color={C.green} size={sz - 4} opacity={ease(f, pq, 8)} />
          <Lbl p={add(s.P, [-34 * k, -30 * k])} text="P" color={C.green} size={sz - 4} opacity={ease(f, pq + 5, 8)} />
          <Lbl p={ang(s.S, 285, 50 * k)} text="S" color={C.green} size={sz - 4} opacity={ease(f, pq + 10, 8)} />
          <Lbl p={add(s.Q, [0, 40 * k])} text="Q" color={C.green} size={sz - 4} opacity={ease(f, pq + 15, 8)} />
        </>
      )}
      {children}
    </g>
  );
};

// ---------- small pieces ----------
const CHOICES = ['2\\sqrt{3}', '4\\sqrt{3}', '8', '6\\sqrt{3}', '12'];
const ChoiceRow: React.FC<{ y: number; start: (i: number) => number; hi?: number; x?: number }> = ({ y, start, hi, x = 150 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22 }}>
      {CHOICES.map((c, i) => {
        const on = hi === i;
        return (
          <div key={i} style={{ ...fadeUp(f, start(i), 10), background: on ? C.green : C.card, color: on ? '#fff' : C.ink, borderRadius: 18, padding: '10px 24px', fontSize: 44, fontWeight: 800, display: 'flex', alignItems: 'center', boxShadow: on ? '0 8px 26px rgba(33,196,93,0.4)' : '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ color: on ? '#fff' : C.muted, fontSize: 30, marginRight: 12, border: `3px solid ${on ? '#fff' : C.line}`, borderRadius: 10, padding: '0 8px' }}>{'ABCDE'[i]}</span>
            <Tex tex={c} size={46} color={on ? '#fff' : C.ink} />
          </div>
        );
      })}
    </div>
  );
};

const MoreLess: React.FC<{ x: number; y: number; start: number; hi?: 'more' | 'less' | null; hiStart?: number }> = ({ x, y, start, hi, hiStart = ON }) => {
  const f = useCurrentFrame();
  const chip = (t: string, on: boolean, dx: number) => (
    <div key={t} style={{ position: 'absolute', left: x + dx, top: y, minWidth: 260, textAlign: 'center', boxSizing: 'border-box', background: on ? C.green : C.card, color: on ? '#fff' : C.ink, border: `6px solid ${on ? C.green : C.violet}`, borderRadius: 30, padding: '12px 30px', fontSize: 60, fontWeight: 900, boxShadow: on ? '0 10px 30px rgba(33,196,93,0.4)' : '0 6px 20px rgba(30,40,80,0.08)' }}>
      {t}
    </div>
  );
  return (
    <div style={fadeUp(f, start)}>
      {chip('MORE', hi === 'more' && f >= hiStart, 0)}
      {chip('LESS', hi === 'less' && f >= hiStart, 310)}
    </div>
  );
};

const Hint: React.FC<{ x: number; y: number; start: number; w?: number; size?: number; color?: string; children: React.ReactNode }> = ({ x, y, start, w = 640, size = 44, color = C.muted, children }) => {
  const f = useCurrentFrame();
  return (
    <Text x={x} y={y} w={w} size={size} weight={800} color={color} style={fadeUp(f, start)}>
      {children}
    </Text>
  );
};

const TrapCard: React.FC<{ y: number; start: number; letter: string; tex: string; note: string }> = ({ y, start, letter, tex, note }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  if (s <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: PANEL, top: y, width: 640, height: 134, boxSizing: 'border-box', background: C.card, border: `5px solid ${C.red}`, borderRadius: 26, padding: '5px 24px', boxShadow: '0 8px 28px rgba(239,67,67,0.14)', transform: `scale(${s})`, transformOrigin: 'left center', opacity: Math.min(1, s * 2) }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
        <div style={{ width: 52, height: 52, borderRadius: 26, background: C.red, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 38, fontWeight: 900, flex: 'none' }}>{letter}</div>
        <div style={{ whiteSpace: 'nowrap' }}><Tex tex={tex} size={42} color={C.ink} /></div>
        <div style={{ fontSize: 56, fontWeight: 900, color: C.red }}>✗</div>
      </div>
      <div style={{ fontSize: 32, fontWeight: 800, color: C.muted, marginTop: 4 }}>{note}</div>
    </div>
  );
};

/** The picture used in nearly every scene: Stage + Fig. */
const Pic: React.FC<{ p: FigP; children?: React.ReactNode }> = ({ p, children }) => (
  <Stage>
    <Fig {...p}>{children}</Fig>
  </Stage>
);

const OFF = 1e9;
const win = (f: number, a: number, b: number) => ease(f, a, 10) * (1 - ease(f, b, 10));
const Ring: React.FC<{ p: Pt; start: number; end: number }> = ({ p, start, end }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  return o <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={56} fill="none" stroke={C.amber} strokeWidth={8} opacity={o} />;
};

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = pop(f, at(scene, 0, 0.55));
  return (
    <>
      <Pic p={{ g: GM, m: M, pulse: at(scene, 0, 0.5) }} />
      <div style={{ position: 'absolute', left: PANEL, top: 190, transform: `scale(${s})`, transformOrigin: 'left center', opacity: Math.min(1, s * 2) }}>
        <div style={{ background: C.card, border: `7px solid ${C.violet}`, borderRadius: 30, padding: '10px 44px', boxShadow: '0 8px 28px rgba(123,97,255,0.2)', fontSize: 100, fontWeight: 900, color: C.violet, whiteSpace: 'nowrap' }}>1/10 ?</div>
      </div>
      <MoreLess x={PANEL} y={400} start={at(scene, 1, 0.1)} />
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Pic p={{ g: GM, m: MQ, par: at(scene, 0, 0.2), lab: at(scene, 0, 0.45), sides: at(scene, 1, 0.3), bis: { A: at(scene, 2, 0.3), B: at(scene, 2, 0.4), C: at(scene, 2, 0.5), D: at(scene, 2, 0.6) }, rect: at(scene, 2, 0.75) }} />
      <div style={{ position: 'absolute', left: 70, top: 100, width: 640, boxSizing: 'border-box', background: C.card, borderRadius: 32, padding: '24px 36px', fontSize: 42, fontWeight: 600, lineHeight: 1.38, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 4) }}>
        <span>In parallelogram <b>ABCD</b>, </span>
        <span><Mark on={at(scene, 0, 0.55)}>AB = 10</Mark> and <Mark on={at(scene, 0, 0.8)}>BC = 6</Mark>. </span>
        <span><Mark on={at(scene, 1, 0.3)}>∠ABC = 60°.</Mark> </span>
        <span><Mark on={at(scene, 2, 0.1)}>The bisectors of its four angles meet to form a rectangle.</Mark> </span>
        <span><Mark on={at(scene, 2, 0.7)}>What is its area?</Mark></span>
      </div>
      <ChoiceRow y={775} x={110} start={(i) => (i < 3 ? at(scene, 3, 0.3 + i * 0.25) : at(scene, 4, 0.15 + (i - 3) * 0.4))} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const l0 = at(scene, 0, 0.25);
  const l1 = at(scene, 1, 0.1);
  const ring = (p: Pt) => <Ring p={p} start={l0} end={at(scene, 1, 0.0)} />;
  const s = SM;
  return (
    <>
      <Pic p={{ g: GM, m: M, halves: l1 }}>
        {ring(add(mid(s.A, s.B), [0, 62]))}
        {ring(add(mid(s.A, s.D), [-44, 26]))}
        {ring(add(mid(s.B, s.C), [46, -22]))}
        {ring(add(s.B, [100, -52]))}
      </Pic>
      <Card y={130} start={l0} color={C.amber} x={PANEL} w={640} h={100}>
        <div>Given: 10, 6 and 60°</div>
      </Card>
      <Card y={270} start={at(scene, 1, 0.55)} color={C.violet} x={PANEL} w={640} h={110}>
        <div style={{ color: C.violet, fontSize: 56, fontWeight: 900 }}>Area = ?</div>
      </Card>
    </>
  );
};

const makePause = (v: boolean): SceneComponent => ({ scene }) => (
  <>
    <Pic p={v ? { g: GV, m: MV, tenOff: 62 } : { g: GM, m: M }} />
    <Hint x={PANEL} y={100} start={4} size={44} color={C.ink} w={640}>
      {v ? 'AB = 14, BC = 8, angle 60°. Area = ?' : 'Area of the green rectangle = ?'}
    </Hint>
    <Countdown scene={scene} seconds={5} x={1560} y={520} tick={TICK} />
  </>
);

const Sol1Angles: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = SM;
  const l0 = at(scene, 0, 0.5);
  const l1 = at(scene, 1, 0.1);
  const l2 = at(scene, 2, 0.1);
  const l3 = at(scene, 3, 0.35);
  const full = ease(f, l1, 10) * (1 - ease(f, l2, 8));
  const split = ease(f, l2, 10);
  const L = (v: Pt, deg: number, r: number, text: string, o: number, color = C.violet) => <Lbl p={ang(v, deg, r)} text={text} color={color} size={42} opacity={o} />;
  return (
    <>
      <Pic p={{ g: GM, m: M, pq: l3 }}>
        {(['A', 'B', 'C', 'D'] as const).map((c) => (
          <ArcD key={c} v={s[c]} a1={CORN[c][0]} a2={CORN[c][1]} r={72} color={C.violet} width={8} opacity={full} />
        ))}
        {L(s.A, 60, 135, '120°', full)}
        {L(s.C, 240, 135, '120°', full)}
        {L(s.D, -30, 135, '60°', full)}
        {([['A', 0, 60, 120, 60, 'A'], ['B', 120, 150, 180, 30, 'B'], ['C', 180, 240, 300, 60, 'C'], ['D', -60, -30, 0, 30, 'D']] as const).map(([c, lo, md, hi, v]) => {
          const dimv = c === 'A' || c === 'B' ? 1 : 0.55;
          const rr = c === 'A' || c === 'C' ? 88 : 100;
          const lr = c === 'A' || c === 'C' ? 135 : 150;
          const lrr = c === 'C' || c === 'D' ? lr + 30 : lr;
          return (
            <g key={c}>
              <ArcD v={s[c]} a1={lo} a2={md} r={rr} color={C.green} width={8} tick opacity={split * dimv} />
              <ArcD v={s[c]} a1={md} a2={hi} r={rr} color={C.green} width={8} tick opacity={split * dimv} />
              {L(s[c], (lo + md) / 2, lrr, `${v}°`, split * dimv, C.green)}
              {L(s[c], (md + hi) / 2, lrr, `${v}°`, split * dimv, C.green)}
            </g>
          );
        })}
      </Pic>
      <Eq y={100} start={l0} size={48} tex="\angle A + \angle B = 180^\circ" />
      <Eq y={190} start={l1} size={48} tex="\angle A = \angle C = 120^\circ" />
      <Eq y={280} start={at(scene, 1, 0.5)} size={48} tex="\angle B = \angle D = 60^\circ" />
      <Eq y={400} start={l2} size={46} color={C.green} tex="120^\circ \to 60^\circ + 60^\circ" />
      <Eq y={490} start={at(scene, 2, 0.55)} size={46} color={C.green} tex="60^\circ \to 30^\circ + 30^\circ" />
    </>
  );
};

const Sol1Right: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = SM;
  const l0 = at(scene, 0, 0.55);
  const l1 = at(scene, 1, 0.3);
  const l2 = at(scene, 2, 0.35);
  const l3 = at(scene, 3, 0.2);
  const g = (a: number) => ease(f, a, 12);
  // reference 30-60-90 card
  const O: Pt = [1330, 690];
  const T: Pt = [1330, 420];
  const Rr: Pt = [1798, 690];
  return (
    <>
      <Pic p={{ g: GM, m: M, pq: ON, rectOp: 0.2 }}>
        <Poly pts={[s.A, s.B, s.P]} color={C.violet} fill={C.violet} fillOpacity={0.14} width={9} progress={ease(f, l0, 18)} />
        <ArcD v={s.A} a1={0} a2={60} r={96} color={C.amber} width={9} opacity={g(l1)} />
        <Lbl p={ang(s.A, 30, 150)} text="60°" color={C.amber} size={44} opacity={g(l1)} />
        <ArcD v={s.B} a1={150} a2={180} r={96} color={C.amber} width={9} opacity={g(l1 + 8)} />
        <Lbl p={ang(s.B, 165, 150)} text="30°" color={C.amber} size={44} opacity={g(l1 + 8)} />
        <RightMark v={s.P} a={s.A} b={s.B} size={34} opacity={g(l1 + 20)} />
        <Lbl p={add(s.P, [78, -34])} text="90°" color={C.red} size={44} opacity={g(l1 + 20)} />
      </Pic>
      <Eq y={100} start={l1} size={44} tex="60^\circ + 30^\circ + \angle P = 180^\circ" />
      <Eq y={190} start={at(scene, 1, 0.7)} size={48} color={C.red} tex="\angle P = 90^\circ" />
      <Card y={270} start={l2 - 10} color={C.violet} x={PANEL} w={640} h={500}>
        <div style={{ position: 'absolute', left: 28, top: 14, fontSize: 44, fontWeight: 900 }}>30-60-90 triangle</div>
      </Card>
      <Stage>
        <g opacity={g(l2 - 6)}>
          <Poly pts={[O, T, Rr]} color={C.ink} fill={C.violet} fillOpacity={0.08} width={7} progress={ease(f, l2 - 6, 16)} />
          <Seg a={O} b={T} color={C.green} width={11} p={ease(f, l2, 12)} />
          <Seg a={T} b={Rr} color={C.amber} width={11} p={ease(f, l2 + 8, 12)} />
          <Seg a={O} b={Rr} color={C.violet} width={11} p={ease(f, l3, 14)} />
          <RightMark v={O} a={T} b={Rr} size={26} opacity={1} />
          <Lbl p={[O[0] - 50, (O[1] + T[1]) / 2]} text="k" color={C.green} size={54} opacity={g(l2)} />
          <Lbl p={[(T[0] + Rr[0]) / 2 + 30, (T[1] + Rr[1]) / 2 - 46]} text="2k" color={C.amber} size={54} opacity={g(l2 + 8)} />
          <Lbl p={[(O[0] + Rr[0]) / 2, O[1] + 46]} text="k√3" color={C.violet} size={54} opacity={g(l3)} />
          <Lbl p={add(T, [76, 80])} text="60°" color={C.muted} size={40} opacity={1} />
          <Lbl p={add(Rr, [-120, -30])} text="30°" color={C.muted} size={40} opacity={1} />
        </g>
      </Stage>
    </>
  );
};

const Sol1Legs: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = SM;
  const l0 = at(scene, 0, 0.55);
  const l1 = at(scene, 1, 0.3);
  const l2 = at(scene, 2, 0.3);
  const l3 = at(scene, 3, 0.6);
  const g = (a: number) => ease(f, a, 12);
  return (
    <>
      <Pic p={{ g: GM, m: M, pq: ON, rectOp: 0.2 }}>
        <Poly pts={[s.A, s.D, s.R]} color={C.blue} fill={C.blue} fillOpacity={0.16} width={8} progress={ease(f, l1, 16)} />
        <Lbl p={alongLbl(s.A, s.P, 0.3, -48)} text="5" color={C.violet} size={56} opacity={g(l0)} />
        <Lbl p={alongLbl(s.B, s.P, 0.28, 52)} text="5√3" color={C.violet} size={56} opacity={g(l0 + 14)} />
        <ArcD v={s.A} a1={60} a2={120} r={96} color={C.amber} width={9} opacity={g(l1 + 8)} />
        <Lbl p={ang(s.A, 100, 195)} text="60°" color={C.amber} size={42} opacity={g(l1 + 8)} />
        <ArcD v={s.D} a1={-60} a2={-30} r={96} color={C.amber} width={9} opacity={g(l1 + 14)} />
        <Lbl p={ang(s.D, -45, 150)} text="30°" color={C.amber} size={42} opacity={g(l1 + 14)} />
        <RightMark v={s.R} a={s.A} b={s.D} size={30} opacity={g(l1 + 20)} />
        <Lbl p={alongLbl(s.A, s.R, 0.5, 48)} text="3" color={C.blue} size={56} opacity={g(l2)} />
        <Seg a={s.R} b={s.P} color={C.amber} width={14} p={ease(f, l3 - 8, 14)} />
        <Lbl p={alongLbl(s.R, s.P, 0.5, 46)} text="2" color={C.amber} size={56} opacity={g(l3 + 6)} />
      </Pic>
      <Eq y={100} start={l0} size={48} tex="AP = 10 \div 2 = 5" />
      <Eq y={190} start={at(scene, 0, 0.8)} size={48} tex="BP = 5\sqrt{3}" />
      <Eq y={310} start={l2} size={48} color={C.blue} tex="AR = 6 \div 2 = 3" />
      <Eq y={420} start={l3} size={48} color={C.amber} tex="RP = 5 - 3 = 2" />
    </>
  );
};

const Sol1Area: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = SM;
  const l0 = at(scene, 0, 0.5);
  const l1 = at(scene, 1, 0.45);
  const l2 = at(scene, 2, 0.2);
  const l3 = at(scene, 3, 0.55);
  const done = at(scene, 4, 0.97);
  const g = (a: number) => ease(f, a, 12);
  return (
    <>
      <Pic p={{ g: GM, m: M, pq: ON, rectOp: f >= l3 ? 0.6 : 0.2 }}>
        <Lbl p={alongLbl(s.R, s.P, 0.5, 46)} text="2" color={C.amber} size={56} />
        <Poly pts={[s.B, s.C, s.S]} color={C.violet} fill={C.violet} fillOpacity={0.14} width={9} progress={ease(f, l0 - 14, 18)} />
        <ArcD v={s.B} a1={120} a2={150} r={110} color={C.amber} width={9} opacity={g(l0)} />
        <ArcD v={s.C} a1={240} a2={300} r={72} color={C.amber} width={9} opacity={g(l0 + 6)} />
        <RightMark v={s.S} a={s.B} b={s.C} size={30} opacity={g(l0 + 12)} />
        <Lbl p={alongLbl(s.B, s.S, 0.5, -52)} text="3√3" color={C.violet} size={54} opacity={g(l0 + 6)} />
        <Seg a={s.S} b={s.P} color={C.amber} width={14} p={ease(f, l1, 14)} />
        <Lbl p={alongLbl(s.P, s.S, 0.5, 56)} text="2√3" color={C.amber} size={54} opacity={g(l2)} />
      </Pic>
      <Eq y={100} start={l0} size={48} tex="BS = 3\sqrt{3}" />
      <Eq y={190} start={l1} size={48} tex="PS = 5\sqrt{3} - 3\sqrt{3}" />
      <Eq y={280} start={l2} size={48} color={C.amber} tex="= 2\sqrt{3}" />
      <Eq y={390} start={l3} size={50} color={C.green} tex="Area = 2 \times 2\sqrt{3} = 4\sqrt{3}" />
      <AnswerBadge x={1560} y={560} tex="B:\ 4\sqrt{3}" start={done} />
      <Confetti x={1560} y={560} start={done} seed={11} />
    </>
  );
};

const Sol1Guess: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = SM;
  const l0 = at(scene, 0, 0.5);
  const l1 = at(scene, 1, 0.45);
  const l2 = at(scene, 2, 0.25);
  const g = (a: number) => ease(f, a, 12);
  return (
    <>
      <Pic p={{ g: GM, m: M, pq: ON }}>
        <Poly pts={[s.B, s.C, s.H]} color={C.violet} fill={C.violet} fillOpacity={0.1} width={7} progress={ease(f, l0 - 10, 16)} />
        <Seg a={s.C} b={s.H} color={C.ink} width={8} dash="14 10" p={ease(f, l0 - 14, 16)} />
        <RightMark v={s.H} a={s.C} b={s.B} size={30} opacity={g(l0 + 6)} />
        <Lbl p={add(s.H, [0, 46])} text="H" size={48} opacity={g(l0)} />
        <Lbl p={add(s.H, [16, -200])} text="3√3" color={C.violet} size={54} anchor="start" opacity={g(l0 + 10)} />
      </Pic>
      <Eq y={100} start={l0} size={48} tex="\text{height} = 3\sqrt{3}" />
      <Eq y={190} start={l1} size={42} tex="Area = 10 \times 3\sqrt{3} = 30\sqrt{3}" />
      <Eq y={290} start={l2} size={48} tex="30\sqrt{3} \div 10 = 3\sqrt{3}" />
      <Eq y={380} start={at(scene, 2, 0.6)} size={50} color={C.green} tex="4\sqrt{3} > 3\sqrt{3}" />
      <MoreLess x={PANEL} y={500} start={l1} hi="more" hiStart={at(scene, 2, 0.85)} />
    </>
  );
};

const Sol2Iso: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = SM;
  const l1 = at(scene, 1, 0.45);
  const l2 = at(scene, 2, 0.3);
  const l3 = at(scene, 3, 0.4);
  const l4 = at(scene, 4, 0.2);
  const g = (a: number) => ease(f, a, 12);
  return (
    <>
      <Pic p={{ g: GM, m: M, rect: OFF, bis: { A: ON, D: l4 }, bisTo: { D: GM.R } }}>
        <Seg a={s.P} b={s.E} color={C.violet} width={9} p={ease(f, l1, 20)} />
        <Dot p={s.E} color={C.amber} r={14} opacity={g(l1 + 14)} />
        <Lbl p={add(s.E, [-6, -50])} text="E" color={C.amber} opacity={g(l1 + 14)} />
        <ArcD v={s.A} a1={0} a2={60} r={90} color={C.amber} width={9} opacity={g(l2)} />
        <Lbl p={ang(s.A, 30, 150)} text="60°" color={C.amber} size={44} opacity={g(l2)} />
        <ArcD v={s.E} a1={180} a2={240} r={70} color={C.amber} width={9} opacity={g(l2 + 14)} />
        <Lbl p={ang(s.E, 210, 135)} text="60°" color={C.amber} size={44} opacity={g(l2 + 14)} />
        <Chevrons a={s.A} b={s.B} color={C.blue} opacity={g(l2 + 22)} />
        <Chevrons a={s.D} b={s.C} color={C.blue} opacity={g(l2 + 22)} />
        <Poly pts={[s.A, s.D, s.E]} color={C.primary} fill={C.primary} fillOpacity={0.16} width={7} progress={ease(f, l3 - 6, 18)} />
        <Ticks a={s.D} b={s.A} n={2} color={C.primary} opacity={g(l3 + 6)} />
        <Ticks a={s.D} b={s.E} n={2} color={C.primary} opacity={g(l3 + 6)} />
        <Lbl p={add(mid(s.D, s.E), [0, -52])} text="6" opacity={g(l3 + 6)} />
        <RightMark v={s.R} a={s.D} b={s.E} size={28} opacity={g(l4 + 14)} />
        <Ticks a={s.A} b={s.R} n={1} color={C.red} opacity={g(l4 + 20)} />
        <Ticks a={s.R} b={s.E} n={1} color={C.red} opacity={g(l4 + 20)} />
        <Lbl p={add(s.R, [-40, 0])} text="R" color={C.green} size={44} opacity={g(l4 + 14)} />
      </Pic>
      <Eq y={100} start={l2} size={48} tex="\angle EAB = 60^\circ" />
      <Eq y={190} start={at(scene, 2, 0.65)} size={48} tex="\angle AED = 60^\circ" />
      <Eq y={300} start={l3} size={48} color={C.primary} tex="DE = DA = 6" />
      <Eq y={410} start={l4 + 10} size={48} color={C.red} tex="AR = RE" />
    </>
  );
};

const Sol2Diag: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = SM;
  const l0 = at(scene, 0, 0.4);
  const l1 = at(scene, 1, 0.3);
  const l2 = at(scene, 2, 0.2);
  const l3 = at(scene, 3, 0.3);
  const g = (a: number) => ease(f, a, 12);
  const pul = (a: number) => 1 + 0.5 * Math.max(0, Math.sin(Math.min(1, Math.max(0, (f - a) / 24)) * Math.PI));
  return (
    <>
      <Pic p={{ g: GM, m: M, rect: OFF, hideTen: true, bis: { A: ON }, bisTo: { A: GM.E } }}>
        <Poly pts={[s.C, s.B, s.G]} color={C.violet} fill={C.violet} fillOpacity={0.12} width={7} progress={ease(f, l0 - 8, 18)} />
        <Seg a={s.C} b={s.G} color={C.violet} width={9} p={ease(f, l0 - 10, 20)} />
        <Dot p={s.E} color={C.amber} r={14} />
        <Lbl p={add(s.E, [-40, -42])} text="E" color={C.amber} />
        <Dot p={s.G} color={C.amber} r={14} opacity={g(l0)} />
        <Lbl p={add(s.G, [-40, -40])} text="G" color={C.amber} opacity={g(l0)} />
        <Ticks a={s.B} b={s.C} n={2} color={C.primary} opacity={g(l0 + 8)} />
        <Ticks a={s.B} b={s.G} n={2} color={C.primary} opacity={g(l0 + 8)} />
        <Ticks a={s.C} b={s.S} n={1} color={C.red} opacity={g(l0 + 20)} />
        <Ticks a={s.S} b={s.G} n={1} color={C.red} opacity={g(l0 + 20)} />
        <circle cx={s.R[0]} cy={s.R[1]} r={14 * pul(l2)} fill={C.green} stroke={C.bg} strokeWidth={4} />
        <circle cx={s.S[0]} cy={s.S[1]} r={14 * pul(l2)} fill={C.green} stroke={C.bg} strokeWidth={4} opacity={g(l0 + 14)} />
        <Lbl p={add(s.R, [-40, 4])} text="R" color={C.green} size={44} />
        <Lbl p={add(s.S, [40, 4])} text="S" color={C.green} size={44} opacity={g(l0 + 14)} />
        <Lbl p={add(mid(s.B, s.G), [0, -44])} text="6" opacity={g(l0 + 8)} />
        <Bracket a={[s.A[0], 808]} b={[s.G[0], 808]} color={C.amber} label="4" start={l1} size={46} />
        <Bracket a={[s.E[0], 262]} b={[s.C[0], 262]} color={C.amber} label="4" start={l1 + 10} size={46} />
        <Poly pts={[s.A, s.G, s.C, s.E]} color={C.blue} width={11} progress={ease(f, l2, 24)} />
        <Seg a={s.R} b={s.S} color={C.green} width={13} p={ease(f, l3, 16)} />
        <Lbl p={add(mid(s.R, s.S), [0, -58])} text="4" color={C.green} size={54} opacity={g(l3 + 10)} />
        <Chevrons a={s.R} b={s.S} color={C.blue} opacity={g(l3 + 20)} />
        <Chevrons a={s.A} b={s.G} color={C.blue} opacity={g(l3 + 20)} />
      </Pic>
      <Eq y={100} start={at(scene, 0, 0.8)} size={48} tex="BG = BC = 6" />
      <Eq y={190} start={l1} size={48} tex="AG = EC = 10 - 6 = 4" />
      <Hint x={PANEL} y={290} start={l2} size={44} color={C.blue}>AGCE is a parallelogram</Hint>
      <Eq y={400} start={l3} size={48} color={C.green} tex="RS \parallel AB,\ RS = 4" />
    </>
  );
};

const Sol2Finish: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = SM;
  const l0 = at(scene, 0, 0.4);
  const l1 = at(scene, 1, 0.45);
  const l2 = at(scene, 2, 0.3);
  const l3 = at(scene, 3, 0.2);
  const l4 = at(scene, 4, 0.5);
  const g = (a: number) => ease(f, a, 12);
  const out = fadeTo(f, l4 - 8, 0, 10);
  return (
    <>
      <Pic p={{ g: GM, m: M, pq: ON, bis: { A: 0, B: 4, C: 8, D: 12 }, rect: 10, rectOp: 0.25 }}>
        <Seg a={s.R} b={s.S} color={C.green} width={13} p={ease(f, l0, 16)} />
        <Lbl p={add(mid(s.R, s.S), [0, 42])} text="4" color={C.green} size={54} opacity={g(l0 + 8)} />
        <ArcD v={s.R} a1={0} a2={60} r={84} color={C.amber} width={9} opacity={g(l1)} />
        <Lbl p={ang(s.R, 30, 140)} text="60°" color={C.amber} size={44} opacity={g(l1)} />
        <Poly pts={[s.R, s.P, s.S]} color={C.violet} fill={C.violet} fillOpacity={0.16} width={7} progress={ease(f, l2 - 6, 16)} />
        <RightMark v={s.P} a={s.R} b={s.S} size={28} opacity={g(l2 + 8)} />
        <Lbl p={alongLbl(s.R, s.P, 0.5, 46)} text="2" color={C.amber} size={54} opacity={g(l3)} />
        <Lbl p={alongLbl(s.P, s.S, 0.5, 58)} text="2√3" color={C.amber} size={54} opacity={g(l3 + 14)} />
      </Pic>
      <Eq y={100} start={l0} size={48} opacity={out} tex="RS = 10 - 6 = 4" />
      <Eq y={190} start={l1} size={48} opacity={out} tex="\angle PRS = 60^\circ" />
      <Eq y={280} start={l2} size={48} opacity={out} tex="\text{hypotenuse } RS = 4" />
      <Eq y={380} start={l3} size={48} opacity={out} color={C.amber} tex="RP = 4 \div 2 = 2" />
      <Eq y={470} start={at(scene, 3, 0.45)} size={48} opacity={out} color={C.amber} tex="PS = 2\sqrt{3}" />
      <Eq y={560} start={at(scene, 3, 0.7)} size={50} opacity={out} color={C.green} tex="Area = 4\sqrt{3}" />
      <Card y={230} start={l4} color={C.green} x={PANEL} w={640} h={290}>
        <div style={{ fontSize: 46, lineHeight: 1.3 }}>
          <div style={{ color: C.green }}>Tip</div>
          <div>Bisectors in a parallelogram</div>
          <div>→ subtract the sides</div>
        </div>
      </Card>
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = SM;
  const l = (i: number, t = 0.1) => at(scene, i, t);
  const g = (a: number) => ease(f, a, 12);
  const sq = (() => {
    const u = unit(s.P, s.S);
    const n: Pt = [u[1], -u[0]];
    const d = Math.hypot(s.S[0] - s.P[0], s.S[1] - s.P[1]);
    const a = add(s.P, n, d);
    const b = add(s.S, n, d);
    return [s.P, s.S, b, a] as Pt[];
  })();
  const w = (a: number, b: number) => win(f, a, b);
  return (
    <>
      <Pic p={{ g: GM, m: M, pq: ON }}>
        {/* C: diagonal x short side */}
        <g opacity={w(l(0, 0.5), l(3, 0))}>
          <Seg a={s.R} b={s.S} color={C.red} width={13} />
          <Lbl p={add(mid(s.R, s.S), [0, 42])} text="4" color={C.red} size={54} />
        </g>
        <g opacity={w(l(1, 0.5), l(3, 0))}>
          <Lbl p={alongLbl(s.R, s.P, 0.5, 46)} text="2" color={C.amber} size={54} />
        </g>
        <g opacity={w(l(2, 0.1), l(3, 0))}>
          <Lbl p={alongLbl(s.P, s.S, 0.5, 58)} text="2√3" color={C.amber} size={54} />
        </g>
        {/* A: one triangle */}
        <g opacity={w(l(3, 0.15), l(4, 0))}>
          <Poly pts={[s.R, s.P, s.S]} color={C.red} fill={C.red} fillOpacity={0.25} width={6} />
        </g>
        <g opacity={w(l(3, 0.65), l(4, 0))}>
          <Poly pts={[s.R, s.S, s.Q]} color={C.blue} fill={C.blue} fillOpacity={0.22} width={6} />
        </g>
        {/* D: AR = 3 */}
        <g opacity={w(l(4, 0.3), l(5, 0))}>
          <Seg a={s.A} b={s.R} color={C.red} width={14} />
          <Lbl p={alongLbl(s.A, s.R, 0.5, 48)} text="3" color={C.red} size={56} />
        </g>
        {/* E: ghost square */}
        <g opacity={w(l(5, 0.4), 1e9)}>
          <Poly pts={sq} color={C.red} width={7} fill={C.red} fillOpacity={0.08} dashed />
        </g>
      </Pic>
      <TrapCard y={100} start={l(0, 0.4)} letter="C" tex="4 \times 2 = 8" note="4 is the diagonal, not a side" />
      <TrapCard y={238} start={l(3, 0.05)} letter="A" tex="\tfrac12 \cdot 2 \cdot 2\sqrt{3} = 2\sqrt{3}" note="one triangle, not both" />
      <TrapCard y={376} start={l(4, 0.2)} letter="D" tex="3 \times 2\sqrt{3} = 6\sqrt{3}" note="AR = 3 is not a side" />
      <TrapCard y={514} start={l(5, 0.3)} letter="E" tex="(2\sqrt{3})^2 = 12" note="it is not a square" />
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => (
  <>
    <Pic p={{ g: GV, m: MV, tenOff: 62, par: at(scene, 0, 0.1), lab: at(scene, 0, 0.3), sides: at(scene, 0, 0.5), bis: { A: at(scene, 0, 0.7), B: at(scene, 0, 0.75), C: at(scene, 0, 0.8), D: at(scene, 0, 0.85) }, rect: at(scene, 1, 0.1) }} />
    <Card y={170} start={at(scene, 1, 0.4)} color={C.violet} x={PANEL} w={640} h={110}>
      <div style={{ color: C.violet, fontSize: 56, fontWeight: 900 }}>Area = ?</div>
    </Card>
  </>
);

const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = SV;
  const l0 = at(scene, 0, 0.45);
  const l1 = at(scene, 1, 0.3);
  const l2 = at(scene, 2, 0.25);
  const done = at(scene, 2, 0.97);
  const g = (a: number) => ease(f, a, 12);
  return (
    <>
      <Pic p={{ g: GV, m: MV, tenOff: 62, pq: ON }}>
        <Seg a={s.R} b={s.S} color={C.green} width={13} p={ease(f, l0 - 10, 16)} />
        <Lbl p={add(mid(s.R, s.S), [0, 42])} text="6" color={C.green} size={54} opacity={g(l0 + 6)} />
        <Lbl p={alongLbl(s.R, s.P, 0.5, 46)} text="3" color={C.amber} size={54} opacity={g(l1)} />
        <Lbl p={alongLbl(s.P, s.S, 0.5, 58)} text="3√3" color={C.amber} size={54} opacity={g(l1 + 12)} />
      </Pic>
      <Eq y={100} start={l0} size={50} tex="14 - 8 = 6" />
      <Eq y={190} start={l1} size={48} color={C.amber} tex="6 \div 2 = 3" />
      <Eq y={280} start={at(scene, 1, 0.6)} size={48} color={C.amber} tex="\text{other side } 3\sqrt{3}" />
      <Eq y={390} start={l2} size={50} color={C.green} tex="Area = 3 \times 3\sqrt{3} = 9\sqrt{3}" />
      <AnswerBadge x={1560} y={560} tex="9\sqrt{3}" start={done} />
      <Confetti x={1560} y={560} start={done} seed={7} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = SM;
  const o = fadeTo(f, at(scene, 2, 0.05), 0);
  const l0 = at(scene, 0, 0.2);
  const flash = 0.16 + 0.18 * Math.abs(Math.sin(Math.max(0, f - l0) / 9)) * (f > l0 && f < l0 + 90 ? 1 : 0);
  return (
    <>
      <div style={{ opacity: o }}>
        <Pic p={{ g: GM, m: M, pq: ON, rectOp: 0.2 }}>
          <Seg a={s.P} b={s.E} color={C.violet} width={9} />
          <Dot p={s.E} color={C.amber} r={14} />
          <Lbl p={add(s.E, [-6, -50])} text="E" color={C.amber} />
          <Poly pts={[s.A, s.D, s.E]} color={C.primary} fill={C.primary} fillOpacity={ease(f, l0, 10) * flash * 1.6} width={8} progress={ease(f, l0, 16)} />
        </Pic>
        <Card y={230} start={at(scene, 1, 0.3)} color={C.green} x={PANEL} w={640} h={200}>
          <div>
            <div style={{ fontSize: 34, color: C.muted }}>Inside the rectangle</div>
            <Tex tex="\text{diagonal} = AB - BC" size={40} />
          </div>
        </Card>
      </div>
      <SignOff start={at(scene, 2, 0.1)} text="You have got this!" />
      <Confetti x={960} y={380} start={at(scene, 2, 0.2)} seed={3} />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause(false),
  'sol1-angles': Sol1Angles,
  'sol1-right': Sol1Right,
  'sol1-legs': Sol1Legs,
  'sol1-area': Sol1Area,
  'sol1-guess': Sol1Guess,
  'sol2-iso': Sol2Iso,
  'sol2-diag': Sol2Diag,
  'sol2-finish': Sol2Finish,
  traps: Traps,
  variant: Variant,
  try2: makePause(true),
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the guess-first hook + the figure, no answer, no captions.
export const Thumb: React.FC = () => {
  const m = mk(130, 385, 50);
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['More Than', <span key="n"><span style={{ color: C.violet }}>1/10</span>?</span>]}>
      <svg viewBox="-30 0 790 560" style={{ width: '100%', height: '100%' }}>
        <Fig g={GM} m={m} lab={OFF} rectOp={0.45} />
      </svg>
    </ThumbFrame>
  );
};
