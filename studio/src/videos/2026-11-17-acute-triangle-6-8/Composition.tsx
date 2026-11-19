import { Easing, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeTo, fadeUp } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, at, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { NUNITO } from '../../lib/fonts';
import { Countdown } from '../../lib/PauseCard';
import { Stage } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Answer, Confetti, Mark, Pill, Text } from '../../lib/ui';

export const SLUG = '2026-11-17-acute-triangle-6-8';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const GREY = '#5b6275';
const AMBER = C.amber;
const PX = 1030; // right panel x

// ---------- geometry (maths coordinates, y up; screen = origin + unit * maths) ----------
type P2 = [number, number];
type Geo = { p: number; q: number; u: number; ox: number; oy: number };
const G1: Geo = { p: 6, q: 8, u: 52, ox: 500, oy: 570 }; // sides 6 and 8
const G2: Geo = { p: 5, q: 12, u: 46, ox: 300, oy: 600 }; // the variant: 5 and 12
const rad = (d: number) => (d * Math.PI) / 180;
const S = (g: Geo, m: P2): P2 => [g.ox + m[0] * g.u, g.oy - m[1] * g.u];
const Ct = (g: Geo, t: number): P2 => [g.p * Math.cos(rad(t)), g.p * Math.sin(rad(t))];
const Cx = (g: Geo, x: number): P2 => {
  const c = (g.p * g.p + g.q * g.q - x * x) / (2 * g.p * g.q);
  return [g.p * c, g.p * Math.sqrt(Math.max(0, 1 - c * c))];
};
const angleAt = (V: P2, P: P2, Q: P2) => {
  const a: P2 = [P[0] - V[0], P[1] - V[1]];
  const b: P2 = [Q[0] - V[0], Q[1] - V[1]];
  const d = (a[0] * b[0] + a[1] * b[1]) / (Math.hypot(...a) * Math.hypot(...b));
  return (Math.acos(Math.max(-1, Math.min(1, d))) * 180) / Math.PI;
};
const kindOf = (g: Geo, c: P2): 'acute' | 'right' | 'obtuse' => {
  const A: P2 = [0, 0];
  const B: P2 = [g.q, 0];
  const angs = [angleAt(A, B, c), angleAt(B, A, c), angleAt(c, A, B)];
  if (angs.some((a) => a > 90.3)) return 'obtuse';
  if (angs.some((a) => Math.abs(a - 90) < 0.3)) return 'right';
  return 'acute';
};
const KCOL = { acute: C.green, right: AMBER, obtuse: C.red };

/** Piecewise eased keyframes [frame, value]. */
const kf = (f: number, pts: [number, number][]) => {
  const fr: number[] = [];
  pts.forEach(([a]) => fr.push(fr.length ? Math.max(a, fr[fr.length - 1] + 1) : a));
  return interpolate(f, fr, pts.map((p) => p[1]), { ...clamp, easing: Easing.inOut(Easing.cubic) });
};
/** Step through `xs` evenly between frames s and e (no tween between values). */
const hop = (f: number, s: number, e: number, xs: number[]) => xs[Math.min(xs.length - 1, Math.max(0, Math.floor(((f - s) / (e - s)) * xs.length)))];
const pulse = (f: number, s: number, d = 24) => {
  const t = (f - s) / d;
  return t < 0 || t > 1 ? 0 : Math.sin(Math.PI * t);
};

// ---------- the figure ----------
const Label: React.FC<{ p: P2; text: string; color?: string; size?: number; opacity?: number }> = ({ p, text, color = C.ink, size = 48, opacity = 1 }) =>
  opacity <= 0.01 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={opacity} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="central" paintOrder="stroke" stroke={C.bg} strokeWidth={9} strokeLinejoin="round">
      {text}
    </text>
  );

const Line: React.FC<{ a: P2; b: P2; color: string; w?: number; prog?: number; opacity?: number; glow?: boolean; dash?: string }> = ({ a, b, color, w = 8, prog = 1, opacity = 1, glow, dash }) =>
  prog <= 0 || opacity <= 0 ? null : (
    <>
      {glow && <line x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * prog} y2={a[1] + (b[1] - a[1]) * prog} stroke={color} strokeWidth={w + 14} strokeLinecap="round" opacity={0.22 * opacity} />}
      <line x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * prog} y2={a[1] + (b[1] - a[1]) * prog} stroke={color} strokeWidth={w} strokeLinecap="round" opacity={opacity} strokeDasharray={dash} />
    </>
  );

/** Angle mark at maths vertex V between P and Q: arc (green acute / red obtuse), square for 90°. */
const AngleMark: React.FC<{ g: Geo; V: P2; P: P2; Q: P2; o: number; color?: string; r?: number }> = ({ g, V, P, Q, o, color, r = 46 }) => {
  if (o <= 0.01) return null;
  const v = S(g, V);
  const un = (m: P2): P2 => {
    const s = S(g, m);
    const d: P2 = [s[0] - v[0], s[1] - v[1]];
    const L = Math.hypot(...d);
    return [d[0] / L, d[1] / L];
  };
  const a = un(P);
  const b = un(Q);
  const ang = angleAt(V, P, Q);
  const col = color ?? (Math.abs(ang - 90) < 0.3 ? AMBER : ang > 90 ? C.red : C.green);
  if (Math.abs(ang - 90) < 0.3) {
    const s = 34;
    const p1: P2 = [v[0] + a[0] * s, v[1] + a[1] * s];
    const p2: P2 = [p1[0] + b[0] * s, p1[1] + b[1] * s];
    const p3: P2 = [v[0] + b[0] * s, v[1] + b[1] * s];
    return <path d={`M ${v[0]} ${v[1]} L ${p1[0]} ${p1[1]} L ${p2[0]} ${p2[1]} L ${p3[0]} ${p3[1]} Z`} fill={col} fillOpacity={0.3 * o} stroke={col} strokeWidth={6} strokeLinejoin="round" opacity={o} />;
  }
  const p1: P2 = [v[0] + a[0] * r, v[1] + a[1] * r];
  const p2: P2 = [v[0] + b[0] * r, v[1] + b[1] * r];
  const sweep = a[0] * b[1] - a[1] * b[0] > 0 ? 1 : 0;
  return (
    <>
      <path d={`M ${v[0]} ${v[1]} L ${p1[0]} ${p1[1]} A ${r} ${r} 0 0 ${sweep} ${p2[0]} ${p2[1]} Z`} fill={col} fillOpacity={0.28 * o} />
      <path d={`M ${p1[0]} ${p1[1]} A ${r} ${r} 0 0 ${sweep} ${p2[0]} ${p2[1]}`} fill="none" stroke={col} strokeWidth={7} strokeLinecap="round" opacity={o} />
    </>
  );
};

type Ghost = { c: P2; color?: string; o?: number };
type FigProps = {
  g?: Geo;
  c: P2; // C in maths coordinates
  ab?: number; // draw progress of AB
  ac?: number;
  cb?: number;
  arc?: number; // opacity of the dotted path of C
  l8?: number; // label opacities
  l6?: number;
  lx?: number;
  letters?: number; // A, B
  letC?: number;
  xText?: string;
  fill?: number;
  mA?: number;
  mB?: number;
  mC?: number;
  hl?: { ab?: string; ac?: string; cb?: string };
  ghosts?: Ghost[];
  hinge?: number;
  children?: React.ReactNode;
};

const Fig: React.FC<FigProps> = ({ g = G1, c, ab = 1, ac = 1, cb = 1, arc = 0.55, l8 = 1, l6 = 1, lx = 1, letters = 1, letC = 1, xText = 'x', fill = 1, mA = 0, mB = 0, mC = 0, hl = {}, ghosts = [], hinge = 1, children }) => {
  const A: P2 = [0, 0];
  const B: P2 = [g.q, 0];
  const sA = S(g, A);
  const sB = S(g, B);
  const sC = S(g, c);
  const kind = kindOf(g, c);
  const w = (k: 'ab' | 'ac' | 'cb') => (hl[k] ? 16 : 8);
  const col = { ab: hl.ab ?? GREY, ac: hl.ac ?? C.violet, cb: hl.cb ?? C.primary };
  const R = g.p * g.u;
  // label positions
  const dAC: P2 = [sC[0] - sA[0], sC[1] - sA[1]];
  const lenAC = Math.hypot(...dAC) || 1;
  const nAC: P2 = [dAC[1] / lenAC, -dAC[0] / lenAC]; // left normal of A→C on screen (y down)
  const p6: P2 = [sA[0] + dAC[0] * 0.5 + nAC[0] * 40, sA[1] + dAC[1] * 0.5 + nAC[1] * 40];
  const midCB: P2 = [(sB[0] + sC[0]) / 2, (sB[1] + sC[1]) / 2];
  const dCB: P2 = [sB[0] - sC[0], sB[1] - sC[1]];
  const lenCB = Math.hypot(...dCB) || 1;
  let nCB: P2 = [dCB[1] / lenCB, -dCB[0] / lenCB];
  if (nCB[0] * (midCB[0] - sA[0]) + nCB[1] * (midCB[1] - sA[1]) < 0) nCB = [-nCB[0], -nCB[1]];
  const pX: P2 = [midCB[0] + nCB[0] * 42, midCB[1] + nCB[1] * 42];
  const mid: P2 = [(sA[0] + sB[0]) / 2, (sA[1] + sB[1]) / 2];
  const dirC: P2 = [sC[0] - mid[0], sC[1] - mid[1]];
  const lc = Math.hypot(...dirC) || 1;
  const pC: P2 = [sC[0] + (dirC[0] / lc) * 44, sC[1] + (dirC[1] / lc) * 44];
  const tri = `M ${sA[0]} ${sA[1]} L ${sB[0]} ${sB[1]} L ${sC[0]} ${sC[1]} Z`;
  return (
    <Stage>
      <path d={`M ${sA[0] + R} ${sA[1]} A ${R} ${R} 0 0 0 ${sA[0] - R} ${sA[1]}`} fill="none" stroke={C.violet} strokeWidth={4} strokeDasharray="3 14" strokeLinecap="round" opacity={arc} />
      {ghosts.map((gh, i) => {
        const s = S(g, gh.c);
        return <path key={i} d={`M ${sA[0]} ${sA[1]} L ${sB[0]} ${sB[1]} L ${s[0]} ${s[1]} Z`} fill="none" stroke={gh.color ?? C.muted} strokeWidth={4} strokeLinejoin="round" opacity={gh.o ?? 0.4} />;
      })}
      {cb > 0 && <path d={tri} fill={KCOL[kind]} opacity={0.14 * fill * cb} />}
      <Line a={sA} b={sB} color={col.ab} w={w('ab')} prog={ab} glow={!!hl.ab} />
      <Line a={sA} b={sC} color={col.ac} w={w('ac')} prog={ac} glow={!!hl.ac} />
      <Line a={sC} b={sB} color={col.cb} w={w('cb')} prog={cb} glow={!!hl.cb} />
      <AngleMark g={g} V={A} P={B} Q={c} o={mA} />
      <AngleMark g={g} V={B} P={A} Q={c} o={mB} />
      <AngleMark g={g} V={c} P={A} Q={B} o={mC} />
      {hinge > 0 && <circle cx={sA[0]} cy={sA[1]} r={13} fill={C.violet} opacity={hinge} />}
      {ac > 0.9 && <circle cx={sC[0]} cy={sC[1]} r={12} fill={C.primary} stroke={C.card} strokeWidth={4} />}
      {ab > 0.9 && <circle cx={sB[0]} cy={sB[1]} r={10} fill={GREY} />}
      <Label p={[mid[0], mid[1] + 52]} text={String(g.q)} color={GREY} opacity={l8} />
      <Label p={p6} text={String(g.p)} color={C.violet} opacity={l6 * ac} />
      <Label p={pX} text={xText} color={C.primary} opacity={lx * cb} />
      <Label p={[sA[0] - 34, sA[1] + 44]} text="A" opacity={letters} size={44} />
      <Label p={[sB[0] + 34, sB[1] + 44]} text="B" opacity={letters} size={44} />
      <Label p={pC} text="C" opacity={letC * ac} size={44} />
      {children}
    </Stage>
  );
};

// ---------- the number strip 3..13 ----------
const SX = 180;
const SY = 670;
const SP = 72;
const SW = 68;
type Tint = [string, number] | null;
const cellX = (x: number) => SX + (x - 3) * SP;
const Strip: React.FC<{ o: number; tint: (x: number) => Tint }> = ({ o, tint }) => {
  if (o <= 0.01) return null;
  return (
    <>
      {Array.from({ length: 11 }, (_, i) => i + 3).map((x) => {
        const t = tint(x);
        return (
          <div key={x} style={{ position: 'absolute', left: cellX(x), top: SY, width: SW, height: SW, opacity: o, transform: `translateY(${(1 - o) * 20}px)`, borderRadius: 16, background: C.card, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 44, fontWeight: 900 }}>
            {t && <div style={{ position: 'absolute', inset: 0, background: t[0], opacity: t[1] * 0.38 }} />}
            {t && <div style={{ position: 'absolute', inset: 0, borderRadius: 16, border: `4px solid ${t[0]}`, opacity: t[1] }} />}
            <span style={{ position: 'relative' }}>{x}</span>
          </div>
        );
      })}
    </>
  );
};
/** Strip tint state, built up over Solution 1: A obtuse/right (angleA), C obtuse (angleC), the answer (count1). */
const stripTint = (f: number, o: { a?: number; c?: number; ans?: number }) => (x: number): Tint => {
  const a = o.a ?? 0;
  const c = o.c ?? 0;
  const ans = o.ans ?? 0;
  if (ans > 0 && x >= 6 && x <= 9) return [C.green, ans];
  if (x === 10 && a > 0) return [AMBER, a];
  if (x > 10 && a > 0) return [C.red, a];
  if (x < 6 && c > 0) return [C.red, c];
  return null;
};

// ---------- panel pieces ----------
const Fade: React.FC<{ s: number; u?: number; children: React.ReactNode }> = ({ s, u, children }) => {
  const f = useCurrentFrame();
  const st = fadeUp(f, s);
  return <div style={{ ...st, opacity: (st.opacity as number) * (u === undefined ? 1 : 1 - ease(f, u, 10)) }}>{children}</div>;
};

const Eq: React.FC<{ y: number; tex: string; start: number; until?: number; x?: number; size?: number; color?: string }> = ({ y, tex, start, until, x = PX, size = 56, color = C.ink }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...s, opacity: (s.opacity as number) * (until === undefined ? 1 : 1 - ease(f, until, 10)) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Tag: React.FC<{ x: number; y: number; color: string; start: number; until?: number; children: React.ReactNode; size?: number; w?: number }> = ({ x, y, color, start, until, children, size = 44, w }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, background: color, color: '#fff', borderRadius: w ? 36 : 999, padding: '8px 28px', fontSize: size, fontWeight: 900, whiteSpace: w ? 'normal' : 'nowrap', textWrap: 'balance', lineHeight: 1.25, ...s, opacity: (s.opacity as number) * (until === undefined ? 1 : 1 - ease(f, until, 10)) }}>
      {children}
    </div>
  );
};

const CHOICES = ['2', '3', '4', '5', '11'];
const ChoiceRow: React.FC<{ x: number; y: number; start?: (i: number) => number; small?: boolean }> = ({ x, y, start = () => 0, small }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 14, whiteSpace: 'nowrap' }}>
      {CHOICES.map((c, i) => (
        <div key={c} style={{ ...fadeUp(f, start(i), 10), background: C.card, borderRadius: 18, padding: small ? '4px 16px' : '8px 20px', fontSize: small ? 44 : 48, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ color: C.muted, fontSize: 32 }}>{'ABCDE'[i]}</span>
          {c}
        </div>
      ))}
    </div>
  );
};

/** A square number chip (used for the lists of x values). */
const Cell: React.FC<{ x: number; y: number; n: number | string; color: string; o?: number; ring?: number; size?: number }> = ({ x, y, n, color, o = 1, ring = 0, size = 76 }) =>
  o <= 0.01 ? null : (
    <div style={{ position: 'absolute', left: x, top: y, width: size, height: size, borderRadius: 18, background: color === C.muted ? '#eceef4' : `${color}29`, border: `5px solid ${color}`, opacity: o, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900, color: C.ink, boxSizing: 'border-box' }}>
      {n}
      {ring > 0 && <div style={{ position: 'absolute', inset: -14, borderRadius: '50%', border: `7px solid ${C.red}`, opacity: ring }} />}
    </div>
  );
const CELL_P = 88;

// ---------- scenes ----------
const X7 = Cx(G1, 7);

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (t: number) => at(scene, 0, t);
  const t = kf(f, [[0, 58], [L(0.5), 108], [L(0.92), 58]]);
  return (
    <>
      <Fig c={Ct(G1, t)} />
      <div style={{ position: 'absolute', left: PX + 60, top: 290, display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 10 }}>
        <div style={{ ...fadeUp(f, L(0.45)), background: C.green, color: '#fff', borderRadius: 999, padding: '12px 56px', fontSize: 88, fontWeight: 900 }}>Acute</div>
        <div style={{ ...fadeUp(f, L(0.6)), fontSize: 56, fontWeight: 800, color: C.muted, marginLeft: 150 }}>or</div>
        <div style={{ ...fadeUp(f, L(0.72)), background: C.red, color: '#fff', borderRadius: 999, padding: '12px 56px', fontSize: 88, fontWeight: 900 }}>Obtuse</div>
      </div>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const n = (i: number, t = 0) => at(scene, i, t);
  const mk = ease(f, n(2, 0.45), 12);
  return (
    <>
      <Fig c={X7} mA={mk} mB={mk} mC={mk} />
      <div style={{ position: 'absolute', left: PX - 30, top: 150, width: 860, background: C.card, borderRadius: 32, padding: '26px 38px', fontSize: 44, fontWeight: 600, lineHeight: 1.4, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 2) }}>
        A triangle has side lengths <Mark on={n(1, 0.35)}>6, 8 and x</Mark>, where x is a whole number. All three of its angles are <Mark on={n(2, 0.5)}>less than 90°</Mark>. <Mark on={n(3, 0.05)}>How many values of x</Mark> are possible?
      </div>
      <ChoiceRow x={PX - 30} y={600} start={(i) => n(3, 0.55 + i * 0.07)} />
    </>
  );
};

const AngleCard: React.FC<{ x: number; kind: 'acute' | 'obtuse' | 'right'; start: number; verdict: number; ok: boolean }> = ({ x, kind, start, verdict, ok }) => {
  const f = useCurrentFrame();
  const th = kind === 'acute' ? 60 : kind === 'obtuse' ? 125 : 90;
  const col = kind === 'acute' ? C.green : kind === 'obtuse' ? C.red : AMBER;
  const v: P2 = [95, 125];
  const e: P2 = [v[0] + 100 * Math.cos(rad(th)), v[1] - 100 * Math.sin(rad(th))];
  const a1: P2 = [v[0] + 34, v[1]];
  const a2: P2 = [v[0] + 34 * Math.cos(rad(th)), v[1] - 34 * Math.sin(rad(th))];
  return (
    <div style={{ position: 'absolute', left: x, top: 170, width: 270, height: 330, background: C.card, borderRadius: 28, boxShadow: '0 8px 30px rgba(30,40,80,0.08)', ...fadeUp(f, start) }}>
      <svg width={270} height={160} viewBox="0 0 270 160" style={{ marginTop: 14 }}>
        <line x1={v[0]} y1={v[1]} x2={225} y2={v[1]} stroke={GREY} strokeWidth={8} strokeLinecap="round" />
        <line x1={v[0]} y1={v[1]} x2={e[0]} y2={e[1]} stroke={GREY} strokeWidth={8} strokeLinecap="round" />
        {kind === 'right' ? <path d={`M ${v[0] + 30} ${v[1]} L ${v[0] + 30} ${v[1] - 30} L ${v[0]} ${v[1] - 30}`} fill="none" stroke={col} strokeWidth={7} /> : <path d={`M ${a1[0]} ${a1[1]} A 34 34 0 0 0 ${a2[0]} ${a2[1]}`} fill="none" stroke={col} strokeWidth={8} strokeLinecap="round" />}
      </svg>
      <div style={{ textAlign: 'center', fontSize: 52, fontWeight: 900, color: col }}>{kind}</div>
      <div style={{ textAlign: 'center', marginTop: 4 }}>
        <Tex tex={kind === 'acute' ? '<\\,90^\\circ' : kind === 'obtuse' ? '>\\,90^\\circ' : '=\\,90^\\circ'} size={46} />
      </div>
      <svg width={64} height={64} viewBox="0 0 64 64" style={{ position: 'absolute', right: -14, top: -18, opacity: ease(f, verdict, 8), transform: `scale(${0.6 + 0.4 * ease(f, verdict, 8)})` }}>
        <circle cx={32} cy={32} r={32} fill={ok ? C.green : C.red} />
        {ok ? <path d="M16 33 L28 44 L48 22" stroke="#fff" strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M20 20 L44 44 M44 20 L20 44" stroke="#fff" strokeWidth={8} strokeLinecap="round" />}
      </svg>
    </div>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const n = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Fig c={X7} mA={1} mB={1} mC={1} />
      <AngleCard x={PX - 20} kind="acute" start={n(0, 0.03)} verdict={n(0, 0.3)} ok />
      <AngleCard x={PX + 270} kind="obtuse" start={n(0, 0.3)} verdict={n(0, 0.9)} ok={false} />
      <AngleCard x={PX + 560} kind="right" start={n(0, 0.58)} verdict={n(0, 0.72)} ok={false} />
      <Tag x={PX - 20} y={560} w={850} color={C.violet} start={n(1, 0.3)} size={46}>
        Count whole numbers x so all 3 angles are acute
      </Tag>
    </>
  );
};

const makePause = (withChoices: boolean, g: Geo, c: P2, q: string): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Fig g={g} c={c} />
      <Countdown scene={scene} seconds={5} x={1440} y={400} tick={TICK} />
      <div style={{ position: 'absolute', left: PX + 60, top: 650, fontSize: 50, fontWeight: 800, whiteSpace: 'nowrap', ...fadeUp(f, 6) }}>{q}</div>
      {withChoices && <ChoiceRow x={PX - 30} y={740} small />}
    </>
  );
};

// ----- Solution 1 -----

const Hinge: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const n = (i: number, t = 0) => at(scene, i, t);
  const t = kf(f, [[0, 58], [n(2, 0), 58], [n(2, 0.22), 28], [n(2, 0.45), 88], [n(2, 0.62), 58], [n(3, 0), 58], [n(3, 0.12), 58], [n(3, 0.3), 3], [n(3, 0.5), 3], [n(3, 0.76), 177]]);
  const hs = n(4, 0.12);
  const he = n(4, 0.88);
  const xs = [3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 7];
  const hopping = f >= hs;
  const hx = hop(f, hs, he, xs);
  const c = hopping ? Cx(G1, hx) : Ct(G1, t);
  const ghosts: Ghost[] = hopping ? xs.slice(0, 11).filter((x) => f >= hs + ((x - 3 + 1) / xs.length) * (he - hs)).map((x) => ({ c: Cx(G1, x), o: 0.35 })) : [];
  const swing4 = f < n(4, 0.0);
  void swing4;
  return (
    <>
      <Fig
        c={c}
        ab={ease(f, n(1, 0.05), 24)}
        ac={ease(f, n(1, 0.55), 20)}
        cb={ease(f, n(2, 0.6), 14)}
        arc={0.55 * ease(f, n(1, 0.55), 16)}
        l8={ease(f, n(1, 0.3), 10)}
        l6={ease(f, n(1, 0.75), 10)}
        lx={ease(f, n(2, 0.78), 10)}
        letters={ease(f, n(1, 0.25), 10)}
        letC={ease(f, n(2, 0.45), 10)}
        hinge={ease(f, n(0, 0.4), 10)}
        ghosts={ghosts}
      />
      <Eq y={170} start={n(3, 0.36)} tex={String.raw`x > 8 - 6 = 2`} />
      <Eq y={290} start={n(3, 0.8)} tex={String.raw`x < 6 + 8 = 14`} />
      <Strip o={ease(f, n(4, 0.02), 12)} tint={() => null} />
      <Tag x={cellX(3)} y={752} color={C.primary} start={n(4, 0.6)} size={40}>
        real triangles
      </Tag>
    </>
  );
};

const AngleA: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const n = (i: number, t = 0) => at(scene, i, t);
  const t = kf(f, [[0, 58], [n(1, 0.05), 58], [n(1, 0.4), 90], [n(4, 0.02), 90], [n(4, 0.38), 117.28]]);
  const legs = f >= n(1, 0.3) && f < n(2, 0.9);
  const a = ease(f, n(4, 0.6), 10);
  return (
    <>
      <Fig c={Ct(G1, t)} mA={1} hl={legs ? { ab: C.blue, ac: C.violet } : f >= n(3, 0.1) && f < n(4, 0) ? { cb: C.primary } : {}} xText={f >= n(3, 0.55) && f < n(4, 0) ? '10' : 'x'} />
      <Strip o={1} tint={stripTint(f, { a: Math.min(1, ease(f, n(4, 0.6), 10)) })} />
      <Eq y={170} start={n(2, 0.3)} tex={String.raw`6^2 + 8^2 = 36 + 64 = 100`} />
      <Eq y={290} start={n(3, 0.1)} tex={String.raw`x^2 = 100`} />
      <Eq y={400} start={n(3, 0.35)} tex={String.raw`x = 10`} />
      <Tag x={PX} y={520} color={C.violet} start={n(3, 0.7)} size={46}>
        6, 8, 10 triangle
      </Tag>
      <Tag x={PX} y={610} color={C.red} start={n(4, 0.3)} size={46}>
        angle A obtuse
      </Tag>
      <Eq y={700} start={n(4, 0.62)} color={C.green} tex={String.raw`x < 10`} />
      {a > 0 && null}
    </>
  );
};

const AngleC: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const n = (i: number, t = 0) => at(scene, i, t);
  const t = kf(f, [[0, 117.28], [n(0, 0.3), 117.28], [n(0, 0.92), 28.96], [n(1, 0.0), 28.96], [n(1, 0.4), 41.41], [n(4, 0.02), 41.41], [n(4, 0.42), 48.19]]);
  const legs = f >= n(1, 0.3) && f < n(2, 0.0);
  const ghost: Ghost[] = f >= n(4, 0) ? [{ c: Ct(G1, 41.41), color: AMBER, o: 0.55 * ease(f, n(4, 0), 10) }] : [];
  return (
    <>
      <Fig c={Ct(G1, t)} mC={1} hl={legs ? { ab: AMBER, ac: C.violet, cb: C.primary } : {}} ghosts={ghost} />
      <Strip o={1} tint={stripTint(f, { a: 1, c: ease(f, n(4, 0.62), 10) })} />
      <Tag x={PX} y={170} color={AMBER} start={n(1, 0.5)} until={n(2, 0.0)} size={46}>
        the long side is 8
      </Tag>
      <Eq y={170} start={n(2, 0.15)} tex={String.raw`x^2 + 36 = 64`} />
      <Eq y={290} start={n(2, 0.62)} tex={String.raw`x^2 = 28`} />
      <Eq y={430} start={n(3, 0.1)} color={C.red} tex={String.raw`5^2 = 25 < 28`} />
      <Eq y={550} start={n(3, 0.55)} color={C.green} tex={String.raw`6^2 = 36 > 28`} />
      <Eq y={690} start={n(4, 0.62)} color={C.green} tex={String.raw`x \ge 6`} />
    </>
  );
};

const AngleB: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const n = (i: number, t = 0) => at(scene, i, t);
  const c = Cx(G1, 6);
  const l1 = f >= n(1, 0);
  return (
    <>
      <Fig c={c} mB={1} mC={ease(f, n(1, 0.1), 10)} hl={!l1 ? { ac: C.violet } : { ab: GREY }} />
      <Strip o={1} tint={stripTint(f, { a: 1, c: 1 })} />
      <Tag x={PX} y={190} w={830} color={C.violet} start={n(0, 0.45)} size={46}>
        shorter side → smaller angle
      </Tag>
      <Eq y={340} start={n(1, 0.0)} tex={String.raw`B < C`} />
      <Tag x={PX} y={470} w={830} color={C.violet} start={n(1, 0.3)} size={44}>
        only the biggest angle can reach 90°
      </Tag>
      <Tag x={PX} y={620} color={C.green} start={n(1, 0.75)} size={46}>
        B stays acute
      </Tag>
    </>
  );
};

const Count1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const n = (i: number, t = 0) => at(scene, i, t);
  const hs = n(1, 0.02);
  const he = n(1, 0.58);
  let c: P2 = Cx(G1, 6);
  let hx = 6;
  if (f >= n(1, 0)) {
    hx = hop(f, hs, he, [6, 7, 8, 9]);
    c = Cx(G1, hx);
  }
  if (f >= n(2, 0.1)) c = Cx(G1, f < n(2, 0.52) ? hop(f, n(2, 0.1), n(2, 0.45), [3, 4, 5]) : hop(f, n(2, 0.55), n(2, 0.95), [11, 12, 13]));
  if (f >= n(3, 0)) c = Cx(G1, 10);
  const ghosts: Ghost[] = [];
  const end1 = n(1, 0.93);
  const out = f >= n(2, 0) ? 1 - ease(f, n(2, 0), 10) : 1;
  const bars = ease(f, n(3, 0.35), 18);
  const bars2 = ease(f, n(3, 0.55), 18);
  return (
    <>
      <Fig c={c} mA={1} mB={1} mC={1} ghosts={ghosts} />
      <Strip o={1} tint={stripTint(f, { a: 1, c: 1, ans: ease(f, n(0, 0.35), 12) })} />
      <Eq y={170} start={n(0, 0.3)} tex={String.raw`6 \le x < 10`} />
      <Tag x={PX} y={300} color={C.green} start={n(1, 0.45)} until={n(2, 0)} size={50}>
        4 values
      </Tag>
      <div style={{ opacity: out }}>
        <Confetti x={1450} y={540} start={end1} seed={5} />
        <Answer x={1450} y={540} value="C" start={end1} chime={CHIME} />
      </div>
      <Tag x={cellX(3) - 6} y={752} color={C.red} start={n(2, 0.32)} until={n(3, 0)} size={38}>
        angle C obtuse
      </Tag>
      <Tag x={cellX(11) - 30} y={752} color={C.red} start={n(2, 0.82)} until={n(3, 0)} size={38}>
        angle A obtuse
      </Tag>
      <Tag x={cellX(10) - 8} y={752} color={AMBER} start={n(3, 0.05)} size={38}>
        right
      </Tag>
      <div style={{ position: 'absolute', left: PX, top: 280, ...fadeUp(f, n(3, 0.35)) }}>
        <div style={{ width: 70 * 6 * bars, height: 84, borderRadius: 20, background: C.red, color: '#fff', fontSize: 46, fontWeight: 900, display: 'flex', alignItems: 'center', paddingLeft: 28, whiteSpace: 'nowrap', overflow: 'hidden' }}>Obtuse 6</div>
      </div>
      <div style={{ position: 'absolute', left: PX, top: 392, ...fadeUp(f, n(3, 0.55)) }}>
        <div style={{ width: 70 * 4 * bars2, height: 84, borderRadius: 20, background: C.green, color: '#fff', fontSize: 46, fontWeight: 900, display: 'flex', alignItems: 'center', paddingLeft: 28, whiteSpace: 'nowrap', overflow: 'hidden' }}>Acute 4</div>
      </div>
    </>
  );
};

// ----- Solution 2 -----

const Longest: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const n = (i: number, t = 0) => at(scene, i, t);
  const t = kf(f, [[0, 78.58], [n(2, 0), 78.58], [n(2, 0.22), 90], [n(2, 0.45), 90], [n(2, 0.8), 67.98]]);
  const c = f < n(2, 0) ? Cx(G1, 9) : Ct(G1, t);
  const squeezed = f >= n(2, 0.5);
  const ghost: Ghost[] = squeezed ? [{ c: Ct(G1, 90), color: AMBER, o: 0.6 * ease(f, n(2, 0.5), 10) }] : [];
  const early = f < n(2, 0);
  const fm = ease(f, n(1, 0.25), 10);
  return (
    <>
      <Fig c={c} mA={1} mB={early ? fm : 0} mC={early ? fm : 0} hl={early ? { cb: C.primary } : {}} ghosts={ghost} xText="x" />
      <Tag x={PX} y={200} color={C.primary} start={n(0, 0.55)} until={n(2, 0)} size={50}>
        longest side
      </Tag>
      <Text x={PX} y={290} w={600} size={44} color={C.muted} style={{ opacity: ease(f, n(0, 0.6), 10) * (1 - ease(f, n(2, 0), 10)) }}>
        across from
      </Text>
      <Tag x={PX} y={360} color={C.violet} start={n(0, 0.6)} until={n(2, 0)} size={50}>
        biggest angle
      </Tag>
      <Tag x={PX} y={500} color={C.green} start={n(1, 0.3)} until={n(2, 0)} size={46}>
        all 3 angles acute
      </Tag>
      <Tag x={PX} y={200} w={830} color={AMBER} start={n(2, 0.5)} until={n(3, 0)} size={46}>
        angle under 90° → far side gets shorter
      </Tag>
      <div style={{ position: 'absolute', left: PX - 20, top: 190, ...fadeUp(f, n(3, 0.2)), background: C.card, border: `6px solid ${C.violet}`, borderRadius: 28, padding: '12px 30px', whiteSpace: 'nowrap' }}>
        <Tex tex={String.raw`\text{longest}^2 < \text{side}^2 + \text{side}^2`} size={50} />
      </div>
      <Eq y={400} start={n(4, 0.0)} tex={String.raw`6 < 8`} />
      <div style={{ position: 'absolute', left: PX, top: 540, display: 'flex', gap: 30 }}>
        {['Case 1', 'Case 2'].map((s, i) => (
          <div key={s} style={{ ...fadeUp(f, n(4, 0.7 + i * 0.1)), background: C.card, border: `6px solid ${C.violet}`, borderRadius: 24, padding: '12px 40px', fontSize: 56, fontWeight: 900 }}>
            {s}
          </div>
        ))}
      </div>
    </>
  );
};

const C1X = 130;
const C2X = 1010;
const Cases: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const n = (i: number, t = 0) => at(scene, i, t);
  const out = 1 - ease(f, n(6, 0.02), 10);
  const ring = ease(f, n(5, 0.1), 10);
  const merge = ease(f, n(5, 0.45), 14);
  const fade = (s: number) => ease(f, s, 12);
  const l1 = [6, 7, 8];
  const l2 = [8, 9];
  return (
    <>
      <div style={{ opacity: out }}>
        <Tag x={C1X} y={170} color={C.violet} start={n(0, 0.2)} size={44}>
          Case 1: 8 is longest
        </Tag>
        <Eq x={C1X} y={260} start={n(0, 0.7)} tex={String.raw`x \le 8`} />
        <Eq x={C1X} y={360} start={n(1, 0.25)} tex={String.raw`64 < 36 + x^2`} />
        <Eq x={C1X} y={450} start={n(1, 0.75)} tex={String.raw`x^2 > 28`} />
        {l1.map((v, i) => (
          <Cell key={v} x={C1X + i * CELL_P} y={560} n={v} color={C.green} o={fade(n(2, 0.1 + i * 0.12))} ring={v === 8 ? ring : 0} />
        ))}
        <Tag x={C1X} y={660} color={C.green} start={n(2, 0.6)} size={44}>
          3 values
        </Tag>

        <Tag x={C2X} y={170} color={C.violet} start={n(3, 0.2)} size={44}>
          Case 2: x is longest
        </Tag>
        <Eq x={C2X} y={260} start={n(3, 0.7)} tex={String.raw`x \ge 8`} />
        <Eq x={C2X} y={360} start={n(4, 0.15)} tex={String.raw`x^2 < 36 + 64 = 100`} />
        {l2.map((v, i) => (
          <Cell key={v} x={C2X + i * CELL_P} y={560} n={v} color={C.blue} o={fade(n(4, 0.62 + i * 0.12))} ring={v === 8 ? ring : 0} />
        ))}
      </div>
      <div style={{ opacity: out }}>
        {[6, 7, 8, 9].map((v, i) => (
          <Cell key={v} x={660 + i * CELL_P} y={740} n={v} color={C.primary} o={merge} />
        ))}
      </div>
      <div style={{ opacity: out }}>
        <Tag x={1040} y={748} color={C.green} start={n(5, 0.75)} size={50}>
          4
        </Tag>
      </div>
      <Text x={960} y={330} w={1500} align="center" size={84} weight={900} style={{ opacity: ease(f, n(6, 0.3), 12) }}>
        No time to draw?
      </Text>
      <Text x={960} y={470} w={1500} align="center" size={84} weight={900} color={C.green} style={{ opacity: ease(f, n(6, 0.6), 12) }}>
        Square and compare.
      </Text>
    </>
  );
};

// ----- Traps -----

const TrapCard: React.FC<{ letter: string; value: string; start: number; until?: number; h?: number; children: React.ReactNode }> = ({ letter, value, start, until, h = 340, children }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  return (
    <div style={{ position: 'absolute', left: 230, top: 150, width: 1460, background: C.card, borderRadius: 32, overflow: 'hidden', boxShadow: '0 8px 30px rgba(30,40,80,0.08)', ...s, opacity: (s.opacity as number) * (until === undefined ? 1 : 1 - ease(f, until, 10)) }}>
      <div style={{ background: C.red, color: '#fff', padding: '12px 36px', display: 'flex', alignItems: 'center', gap: 22, fontSize: 52, fontWeight: 900 }}>
        <span style={{ width: 66, height: 66, borderRadius: 18, background: '#fff', color: C.red, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{letter}</span>
        {value}
      </div>
      <div style={{ padding: '14px 36px 24px', height: h, position: 'relative' }}>{children}</div>
    </div>
  );
};

/** A tag/Eq living inside a card body (relative coordinates). */
const InTag: React.FC<{ x: number; y: number; color: string; start: number; children: React.ReactNode; size?: number }> = ({ x, y, color, start, children, size = 44 }) => (
  <Tag x={x} y={y} color={color} start={start} size={size}>
    {children}
  </Tag>
);

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const n = (i: number, t = 0) => at(scene, i, t);
  const all = Array.from({ length: 11 }, (_, i) => i + 3);
  const o = (s: number) => ease(f, s, 12);
  return (
    <>
      <TrapCard letter="E" value="11" start={n(0, 0.05)} until={n(1, 0)}>
        {all.map((x, i) => (
          <Cell key={x} x={i * CELL_P} y={30} n={x} color={C.red} o={o(n(0, 0.3 + i * 0.03))} />
        ))}
        <InTag x={0} y={170} color={C.red} start={n(0, 0.7)}>
          every triangle, no acute test
        </InTag>
      </TrapCard>

      <TrapCard letter="D" value="5" start={n(1, 0.05)} until={n(3, 0)}>
        {/* L2: x = 10 included */}
        <div style={{ opacity: f < n(2, 0) ? 1 : 1 - ease(f, n(2, 0), 10) }}>
          {[6, 7, 8, 9, 10].map((x, i) => (
            <Cell key={x} x={i * CELL_P} y={30} n={x} color={x === 10 ? C.red : C.muted} o={o(n(1, 0.1 + i * 0.05))} />
          ))}
          <svg width={460} height={460} viewBox="0 0 460 460" style={{ position: 'absolute', left: 0, top: -460 + 460, overflow: 'visible', pointerEvents: 'none' }}>
            <g opacity={0.6 * ease(f, n(1, 0.55), 10)} stroke={C.red} strokeWidth={6} strokeLinecap="round">
              <line x1={4 * CELL_P + 10} y1={94} x2={4 * CELL_P + 66} y2={38} />
            </g>
          </svg>
          <svg width={420} height={300} viewBox="0 0 420 300" style={{ position: 'absolute', left: 700, top: 20, opacity: ease(f, n(1, 0.6), 12) }}>
            <path d="M 70 200 L 330 200 L 70 44 Z" fill={C.red} fillOpacity={0.12} stroke={C.ink} strokeWidth={6} strokeLinejoin="round" />
            <path d="M 70 200 L 106 200 L 106 164 L 70 164" fill={AMBER} fillOpacity={0.35} stroke={AMBER} strokeWidth={6} />
            <Label p={[28, 122]} text="6" color={C.violet} />
            <Label p={[200, 248]} text="8" color={GREY} />
            <Label p={[240, 100]} text="10" color={C.primary} />
          </svg>
          <InTag x={0} y={170} color={C.red} start={n(1, 0.62)}>
            6, 8, 10 has a right angle
          </InTag>
        </div>
        {/* L3: three plus two, counted eight twice */}
        <div style={{ opacity: ease(f, n(2, 0), 10) }}>
          {[6, 7, 8].map((x, i) => (
            <Cell key={x} x={i * CELL_P} y={30} n={x} color={C.green} o={o(n(2, 0.45))} ring={x === 8 ? ease(f, n(2, 0.78), 10) : 0} />
          ))}
          <div style={{ position: 'absolute', left: 3 * CELL_P + 10, top: 42, fontSize: 56, fontWeight: 900 }}>+</div>
          {[8, 9].map((x, i) => (
            <Cell key={x} x={4 * CELL_P + 10 + i * CELL_P} y={30} n={x} color={C.blue} o={o(n(2, 0.5))} ring={x === 8 ? ease(f, n(2, 0.78), 10) : 0} />
          ))}
          <div style={{ position: 'absolute', left: 0, top: 150, display: 'flex', alignItems: 'center', gap: 18, whiteSpace: 'nowrap', opacity: ease(f, n(2, 0.5), 12) }}>
            <Tex tex={String.raw`3 + 2 =`} size={56} />
            <span style={{ fontSize: 56, fontWeight: 900, color: C.red, textDecoration: 'line-through', textDecorationThickness: 7 }}>5</span>
          </div>
          <InTag x={400} y={150} color={C.red} start={n(2, 0.78)}>
            8 counted twice
          </InTag>
        </div>
      </TrapCard>

      <TrapCard letter="B" value="3" start={n(3, 0.05)} until={n(4, 0)}>
        {[6, 7, 8].map((x, i) => (
          <Cell key={x} x={i * CELL_P} y={30} n={x} color={C.green} o={o(n(3, 0.4))} />
        ))}
        {[8, 9].map((x, i) => (
          <Cell key={x} x={4 * CELL_P + 10 + i * CELL_P} y={30} n={x} color={C.muted} o={0.35 * o(n(3, 0.4))} />
        ))}
        <InTag x={0} y={150} color={C.violet} start={n(3, 0.5)}>
          case 1 only: 8 is longest
        </InTag>
        <InTag x={0} y={250} color={C.red} start={n(3, 0.75)}>
          case 2 left out
        </InTag>
      </TrapCard>

      <TrapCard letter="A" value="2" start={n(4, 0.05)}>
        {[6, 7, 8].map((x, i) => (
          <Cell key={x} x={i * CELL_P} y={30} n={x} color={C.muted} o={0.35 * o(n(4, 0.4))} />
        ))}
        {[8, 9].map((x, i) => (
          <Cell key={x} x={4 * CELL_P + 10 + i * CELL_P} y={30} n={x} color={C.blue} o={o(n(4, 0.4))} />
        ))}
        <InTag x={0} y={150} color={C.violet} start={n(4, 0.5)}>
          case 2 only: x is longest
        </InTag>
        <InTag x={0} y={250} color={C.red} start={n(4, 0.75)}>
          case 1 left out
        </InTag>
      </TrapCard>
    </>
  );
};

// ----- Variant -----

const VX = Ct(G2, 62);
const VAR_CARD = (f: number, s: number, small?: boolean) => (
  <div style={{ position: 'absolute', left: PX - 30, top: small ? 140 : 150, width: 860, background: C.card, borderRadius: 32, padding: '26px 38px', fontSize: 44, fontWeight: 600, lineHeight: 1.4, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, s) }}>
    A triangle has sides <Mark on={s + 20}>5, 12 and x</Mark>, where x is a whole number. All three of its angles are acute. How many values of x are possible?
  </div>
);

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Fig g={G2} c={VX} fill={0} />
      {VAR_CARD(f, 2)}
      <Tag x={PX - 30} y={500} color={C.violet} start={at(scene, 1, 0.55)} size={46}>
        how many whole numbers x?
      </Tag>
    </>
  );
};

const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const n = (i: number, t = 0) => at(scene, i, t);
  const ring = ease(f, n(6, 0.1), 10);
  const merge = ease(f, n(6, 0.4), 14);
  const sq = ease(f, n(5, 0.1), 12);
  return (
    <>
      <Tag x={C1X} y={170} color={C.violet} start={n(0, 0.2)} size={44}>
        Case 1: 12 is longest
      </Tag>
      <Eq x={C1X} y={260} start={n(0, 0.7)} tex={String.raw`x \le 12`} />
      <div style={{ position: 'absolute', left: C1X, top: 350, display: 'flex', gap: 50, whiteSpace: 'nowrap' }}>
        <div style={fadeUp(f, n(1, 0.1))}><Tex tex={String.raw`12^2 = 144`} size={56} /></div>
        <div style={fadeUp(f, n(1, 0.6))}><Tex tex={String.raw`5^2 = 25`} size={56} /></div>
      </div>
      <Eq x={C1X} y={450} start={n(2, 0.3)} tex={String.raw`x^2 > 144 - 25 = 119`} />
      <div style={{ position: 'absolute', left: C1X, top: 550, display: 'flex', gap: 50, whiteSpace: 'nowrap' }}>
        <div style={fadeUp(f, n(3, 0.0))}><Tex tex={String.raw`10^2 = 100`} size={56} color={C.red} /></div>
        <div style={fadeUp(f, n(3, 0.3))}><Tex tex={String.raw`11^2 = 121`} size={56} color={C.green} /></div>
      </div>
      {[11, 12].map((v, i) => (
        <Cell key={v} x={C1X + i * CELL_P} y={650} n={v} color={C.green} o={ease(f, n(3, 0.75 + i * 0.1), 12)} ring={v === 12 ? ring : 0} />
      ))}

      <Tag x={C2X} y={170} color={C.violet} start={n(4, 0.15)} size={44}>
        Case 2: x is longest
      </Tag>
      <Eq x={C2X} y={260} start={n(4, 0.55)} tex={String.raw`25 + 144 = 169`} />
      <Eq x={C2X} y={360} start={n(5, 0.0)} tex={String.raw`13^2 = 169`} />
      <svg style={{ position: 'absolute', left: C2X + 430, top: 330, opacity: sq }} width={440} height={240} viewBox="-30 0 440 240">
        <path d="M 40 170 L 290 170 L 40 30 Z" fill={AMBER} fillOpacity={0.12} stroke={C.ink} strokeWidth={6} strokeLinejoin="round" />
        <path d="M 40 170 L 76 170 L 76 134 L 40 134" fill={AMBER} fillOpacity={0.35} stroke={AMBER} strokeWidth={6} />
        <Label p={[0, 100]} text="5" color={C.violet} size={44} />
        <Label p={[165, 212]} text="12" color={GREY} size={44} />
        <Label p={[215, 78]} text="13" color={C.primary} size={44} />
      </svg>
      <Tag x={C2X} y={460} color={AMBER} start={n(5, 0.3)} size={44}>
        right triangle
      </Tag>
      <Cell x={C2X} y={650} n={12} color={C.blue} o={ease(f, n(5, 0.7), 12)} ring={ring} />

      {[11, 12].map((v, i) => (
        <Cell key={v} x={800 + i * CELL_P} y={760} n={v} color={C.primary} o={merge} />
      ))}
      <Tag x={1010} y={768} color={C.green} start={n(6, 0.7)} size={46}>
        2 values
      </Tag>
    </>
  );
};

// ----- Recap -----

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const n = (i: number, t = 0) => at(scene, i, t);
  const cardOut = fadeTo(f, n(2, 0.02));
  const l1 = ease(f, n(1, 0.05), 12);
  const nx = (v: number) => 260 + (v - 3) * 130;
  const e1 = 260 + (Math.sqrt(28) - 3) * 130;
  const e2 = nx(10);
  return (
    <>
      <div style={{ opacity: cardOut }}>
        <div style={{ position: 'absolute', left: 260, top: 230, width: 1400, textAlign: 'center', opacity: ease(f, n(0, 0.3), 14) * (1 - l1) }}>
          <div style={{ display: 'inline-block', background: C.card, border: `6px solid ${C.violet}`, borderRadius: 32, padding: '22px 50px', whiteSpace: 'nowrap' }}>
            <Tex tex={String.raw`\text{longest}^2 < \text{side}^2 + \text{side}^2`} size={72} />
          </div>
        </div>
        <Tag x={640} y={430} color={C.green} start={n(0, 0.6)} until={n(1, 0.05)} size={54}>
          all angles acute
        </Tag>
        <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: l1 }}>
          <rect x={e1} y={470} width={e2 - e1} height={44} rx={22} fill={C.green} opacity={0.3 * ease(f, n(1, 0.55), 14)} />
          <line x1={nx(3)} y1={492} x2={nx(13)} y2={492} stroke={GREY} strokeWidth={8} strokeLinecap="round" />
          {Array.from({ length: 11 }, (_, i) => i + 3).map((v) => (
            <g key={v}>
              <line x1={nx(v)} y1={474} x2={nx(v)} y2={510} stroke={GREY} strokeWidth={6} />
              <text x={nx(v)} y={570} fontFamily={NUNITO} fontWeight={800} fontSize={48} textAnchor="middle" fill={C.ink}>
                {v}
              </text>
            </g>
          ))}
          {[6, 7, 8, 9].map((v) => (
            <circle key={v} cx={nx(v)} cy={492} r={17} fill={C.green} opacity={ease(f, n(1, 0.6), 12)} stroke="#fff" strokeWidth={4} />
          ))}
          {[e1, e2].map((xx, i) => (
            <g key={i} opacity={ease(f, n(1, 0.2 + i * 0.12), 12)}>
              <line x1={xx} y1={400} x2={xx} y2={492} stroke={AMBER} strokeWidth={8} strokeLinecap="round" />
              <circle cx={xx} cy={492} r={15} fill={AMBER} />
            </g>
          ))}
        </svg>
        <Eq x={e1 - 130} y={310} start={n(1, 0.2)} tex={String.raw`x^2 = 28`} size={50} color={AMBER} />
        <Eq x={e2 - 100} y={310} start={n(1, 0.32)} tex={String.raw`x = 10`} size={50} color={AMBER} />
        <Tag x={(e1 + e2) / 2 - 90} y={640} color={C.green} start={n(1, 0.6)} size={50}>
          acute
        </Tag>
      </div>
      <Confetti x={960} y={380} start={n(2, 0.2)} seed={3} />
      <SignOff start={n(2, 0.1)} text="Keep those angles sharp!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause(true, G1, X7, 'How many whole numbers x?'),
  hinge: Hinge,
  angleA: AngleA,
  angleC: AngleC,
  angleB: AngleB,
  count1: Count1,
  longest: Longest,
  cases: Cases,
  traps: Traps,
  variant: Variant,
  try2: ({ scene }) => {
    const f = useCurrentFrame();
    return (
      <>
        <Fig g={G2} c={VX} fill={0} />
        <Countdown scene={scene} seconds={5} x={1440} y={400} tick={TICK} />
        <div style={{ position: 'absolute', left: PX + 60, top: 650, fontSize: 50, fontWeight: 800, whiteSpace: 'nowrap', ...fadeUp(f, 6) }}>Sides 5, 12 and x: how many x?</div>
      </>
    );
  },
  'variant-ans': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh → poster.jpg): the hinge figure, one green acute triangle and red obtuse ghosts. No answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={[<span key="a">Acute or</span>, <span key="b" style={{ color: C.red }}>Obtuse?</span>]}>
    <svg viewBox="150 170 850 560" style={{ width: '100%', height: '100%' }}>
      <ThumbFig />
    </svg>
  </ThumbFrame>
);

const ThumbFig: React.FC = () => {
  const g = G1;
  const A = S(g, [0, 0]);
  const B = S(g, [8, 0]);
  const R = 6 * g.u;
  const tri = (c: P2, col: string, fo: number, so: number) => {
    const s = S(g, c);
    return <path d={`M ${A[0]} ${A[1]} L ${B[0]} ${B[1]} L ${s[0]} ${s[1]} Z`} fill={col} fillOpacity={fo} stroke={col} strokeOpacity={so} strokeWidth={6} strokeLinejoin="round" />;
  };
  const c7 = S(g, Cx(g, 7));
  return (
    <>
      <path d={`M ${A[0] + R} ${A[1]} A ${R} ${R} 0 0 0 ${A[0] - R} ${A[1]}`} fill="none" stroke={C.violet} strokeWidth={5} strokeDasharray="3 15" strokeLinecap="round" opacity={0.6} />
      {tri(Cx(g, 12), C.red, 0.08, 0.5)}
      {tri(Cx(g, 4), C.red, 0.08, 0.5)}
      {tri(Cx(g, 7), C.green, 0.2, 1)}
      <line x1={A[0]} y1={A[1]} x2={c7[0]} y2={c7[1]} stroke={C.violet} strokeWidth={11} strokeLinecap="round" />
      <line x1={c7[0]} y1={c7[1]} x2={B[0]} y2={B[1]} stroke={C.primary} strokeWidth={11} strokeLinecap="round" />
      <line x1={A[0]} y1={A[1]} x2={B[0]} y2={B[1]} stroke={GREY} strokeWidth={11} strokeLinecap="round" />
      <circle cx={A[0]} cy={A[1]} r={16} fill={C.violet} />
      <circle cx={c7[0]} cy={c7[1]} r={15} fill={C.primary} stroke="#fff" strokeWidth={5} />
      <Label p={[(A[0] + B[0]) / 2, A[1] + 56]} text="8" color={GREY} size={56} />
      <Label p={[A[0] + (c7[0] - A[0]) * 0.5 - 38, A[1] + (c7[1] - A[1]) * 0.5 - 22]} text="6" color={C.violet} size={56} />
      <Label p={[(B[0] + c7[0]) / 2 + 36, (B[1] + c7[1]) / 2 - 30]} text="x" color={C.primary} size={56} />
    </>
  );
};

void Pill;
