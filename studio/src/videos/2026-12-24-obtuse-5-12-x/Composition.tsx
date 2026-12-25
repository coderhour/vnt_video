import { Easing, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { NUNITO } from '../../lib/fonts';
import { Countdown } from '../../lib/PauseCard';
import { Stage } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Answer, Confetti, Mark } from '../../lib/ui';
import WORDS from './words.json';

export const SLUG = '2026-12-24-obtuse-5-12-x';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const GREY = '#5b6275';
const AMBER = C.amber;
const PX = 990; // right panel x
const INF = 1e9;

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));

/** Scene-relative frame of a spoken phrase in line i (word timing, words.json). */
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
const sq = (s: Scene, i: number, words: string, after?: string) => {
  const ws = WS(s, i);
  let cur = 0;
  if (after) {
    const toks = after.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
    for (let k = 0; k + toks.length <= ws.length; k++) {
      if (toks.every((t, j) => ws[k + j][0] === t)) { cur = k + toks.length; break; }
    }
    if (!cur) throw new Error(`after "${after}" not in line ${i} of ${s.id}`);
  }
  return words.split(' ').map((w) => {
    let k = cur;
    while (k < ws.length && ws[k][0] !== w) k++;
    if (k >= ws.length) throw new Error(`word "${w}" not found in line ${i} of ${s.id}`);
    cur = k + 1;
    return s.lines[i].from + ws[k][1];
  });
};
// ---------- geometry (maths coordinates, y up; screen = origin + unit * maths) ----------
type P2 = [number, number];
type Geo = { p: number; q: number; u: number; ox: number; oy: number };
const G1: Geo = { p: 5, q: 12, u: 46, ox: 300, oy: 540 }; // sides 5 and 12
const G2: Geo = { p: 7, q: 10, u: 46, ox: 420, oy: 560 }; // the variant: 7 and 10
const HELD = 80.3; // hinge angle before the pause (x drawn off any whole-number answer)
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
/** Piecewise eased keyframes [frame, value]. */
const kf = (f: number, pts: [number, number][]) => {
  const fr: number[] = [];
  pts.forEach(([a]) => fr.push(fr.length ? Math.max(a, fr[fr.length - 1] + 1) : a));
  return interpolate(f, fr, pts.map((p) => p[1]), { ...clamp, easing: Easing.inOut(Easing.cubic) });
};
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

/** Angle mark at maths vertex V between P and Q: arc (green obtuse, grey acute), square for 90°. */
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
  const col = color ?? (Math.abs(ang - 90) < 0.3 ? AMBER : ang > 90 ? C.green : GREY);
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
  tint?: string; // triangle fill
  mA?: number;
  mB?: number;
  mC?: number;
  hl?: { ab?: string; ac?: string; cb?: string };
  ghosts?: Ghost[];
  hinge?: number;
  children?: React.ReactNode;
};

const Fig: React.FC<FigProps> = ({ g = G1, c, ab = 1, ac = 1, cb = 1, arc = 0.55, l8 = 1, l6 = 1, lx = 1, letters = 1, letC = 1, xText = 'x', tint = C.violet, mA = 0, mB = 0, mC = 0, hl = {}, ghosts = [], hinge = 1, children }) => {
  const A: P2 = [0, 0];
  const B: P2 = [g.q, 0];
  const sA = S(g, A);
  const sB = S(g, B);
  const sC = S(g, c);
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
  // when the door is nearly shut, C sits on the other sides: lift its letter clear of them
  const pC: P2 = sA[1] - sC[1] < 50 ? [sC[0], sC[1] - 48] : [sC[0] + (dirC[0] / lc) * 44, sC[1] + (dirC[1] / lc) * 44];
  const tri = `M ${sA[0]} ${sA[1]} L ${sB[0]} ${sB[1]} L ${sC[0]} ${sC[1]} Z`;
  return (
    <Stage>
      <path d={`M ${sA[0] + R} ${sA[1]} A ${R} ${R} 0 0 0 ${sA[0] - R} ${sA[1]}`} fill="none" stroke={C.violet} strokeWidth={4} strokeDasharray="3 14" strokeLinecap="round" opacity={arc} />
      {ghosts.map((gh, i) => {
        const s = S(g, gh.c);
        return <path key={i} d={`M ${sA[0]} ${sA[1]} L ${sB[0]} ${sB[1]} L ${s[0]} ${s[1]} Z`} fill="none" stroke={gh.color ?? C.muted} strokeWidth={4} strokeLinejoin="round" opacity={gh.o ?? 0.4} />;
      })}
      {cb > 0 && <path d={tri} fill={tint} opacity={0.09 * cb} />}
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
      <Label p={[sA[0] - 34, sA[1] + 44]} text="A" opacity={letters} size={48} />
      <Label p={[sB[0] + 34, sB[1] + 44]} text="B" opacity={letters} size={48} />
      <Label p={pC} text="C" opacity={letC * ac} size={48} />
      {children}
    </Stage>
  );
};

// ---------- the number strip 8..16 ----------
const SX = 96;
const SY = 660;
const SP = 86;
const SW = 80;
type Tint = [string, number] | null;
const cellX = (x: number) => SX + (x - 8) * SP;
const Strip: React.FC<{ o: number; tint: (x: number) => Tint; ring?: (x: number) => number }> = ({ o, tint, ring = () => 0 }) => {
  if (o <= 0.01) return null;
  return (
    <>
      {Array.from({ length: 9 }, (_, i) => i + 8).map((x) => {
        const t = tint(x);
        const r = ring(x);
        return (
          <div key={x} style={{ position: 'absolute', left: cellX(x), top: SY, width: SW, height: SW, opacity: o, transform: `translateY(${(1 - o) * 20}px) scale(${1 + 0.14 * r})`, borderRadius: 16, background: C.card, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 50, fontWeight: 900 }}>
            {t && <div style={{ position: 'absolute', inset: 0, background: t[0], opacity: t[1] * (t[0] === C.muted ? 0.22 : 0.38) }} />}
            {t && <div style={{ position: 'absolute', inset: 0, borderRadius: 16, border: `5px solid ${t[0]}`, opacity: t[1] }} />}
            <span style={{ position: 'relative' }}>{x}</span>
          </div>
        );
      })}
    </>
  );
};

// ---------- panel pieces ----------
const Eq: React.FC<{ y: number; tex: string; start: number; until?: number; x?: number; size?: number; color?: string }> = ({ y, tex, start, until, x = PX, size = 60, color = C.ink }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...s, opacity: (s.opacity as number) * (until === undefined ? 1 : 1 - ease(f, until, 10)) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

/** One equation revealed piece by piece: [tex, frame]. */
const Build: React.FC<{ x?: number; y: number; parts: [string, number][]; color?: string }> = ({ x = PX, y, parts, color = C.ink }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'baseline', gap: 16, whiteSpace: 'nowrap' }}>
      {parts.map(([tex, s], i) => (
        <div key={i} style={{ opacity: ease(f, s, 10) }}>
          <Tex tex={tex} size={58} color={color} />
        </div>
      ))}
    </div>
  );
};

const Tag: React.FC<{ x: number; y: number; color: string; start: number; until?: number; children: React.ReactNode; size?: number; w?: number }> = ({ x, y, color, start, until, children, size = 48, w }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, textAlign: w ? 'center' : undefined, boxSizing: 'border-box', background: color, color: '#fff', borderRadius: w ? 36 : 999, padding: '8px 28px', fontSize: size, fontWeight: 900, whiteSpace: w ? 'normal' : 'nowrap', textWrap: w ? 'balance' : 'nowrap', lineHeight: 1.25, ...s, opacity: (s.opacity as number) * (until === undefined ? 1 : 1 - ease(f, until, 10)) }}>
      {children}
    </div>
  );
};

const CHOICES = ['3', '4', '6', '7', '8'];
const ChoiceRow: React.FC<{ x: number; y: number; start?: (i: number) => number; nudge?: number }> = ({ x, y, start = () => 0, nudge = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 18, whiteSpace: 'nowrap' }}>
      {CHOICES.map((c, i) => (
        <div key={c} style={{ ...fadeUp(f, start(i), 10) }}>
          <div style={{ transform: `translateY(${-14 * pulse(f, nudge + i * 4)}px)`, background: C.card, borderRadius: 18, padding: '8px 26px', fontSize: 52, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.09)', display: 'flex', alignItems: 'center', gap: 12 }}>
            <span style={{ color: C.muted, fontSize: 48 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        </div>
      ))}
    </div>
  );
};

const CARD: React.CSSProperties = { position: 'absolute', background: C.card, borderRadius: 32, padding: '24px 36px', fontSize: 48, fontWeight: 600, lineHeight: 1.4, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', boxSizing: 'border-box' };
const QCard: React.FC<{ x: number; y: number; w: number; s?: number; m?: [number, number, number] }> = ({ x, y, w, s = 0, m = [-30, -30, -30] }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ ...CARD, left: x, top: y, width: w, ...fadeUp(f, s) }}>
      A triangle has side lengths <Mark on={m[0]}>5, 12 and x</Mark>, where x is a whole number. One of its angles is <Mark on={m[1]}>greater than 90°</Mark>. <Mark on={m[2]}>How many values of x</Mark> are possible?
    </div>
  );
};
const VCard: React.FC<{ x: number; y: number; w: number; s?: number; m?: number }> = ({ x, y, w, s = 0, m = -30 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ ...CARD, left: x, top: y, width: w, ...fadeUp(f, s) }}>
      A triangle has sides <Mark on={m}>7, 10 and x</Mark>, where x is a whole number. One of its angles is greater than 90°. How many values of x are possible?
    </div>
  );
};

/** A square number chip (used for the lists of x values). `cross` strikes it out. */
const Cell: React.FC<{ x: number; y: number; n: number | string; color: string; o?: number; ring?: number; cross?: number; size?: number }> = ({ x, y, n, color, o = 1, ring = 0, cross = 0, size = 86 }) =>
  o <= 0.01 ? null : (
    <div style={{ position: 'absolute', left: x, top: y, width: size, height: size, borderRadius: 18, background: color === C.muted ? '#eceef4' : `${color}29`, border: `5px solid ${color}`, opacity: o, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900, color: C.ink, boxSizing: 'border-box' }}>
      {n}
      {ring > 0 && <div style={{ position: 'absolute', inset: -10, borderRadius: '50%', border: `7px solid ${C.red}`, opacity: ring }} />}
      {cross > 0 && (
        <svg width={size} height={size} viewBox="0 0 86 86" style={{ position: 'absolute', left: -5, top: -5, opacity: cross }}>
          <path d="M14 14 L72 72 M72 14 L14 72" stroke={C.red} strokeWidth={8} strokeOpacity={0.55} strokeLinecap="round" />
        </svg>
      )}
    </div>
  );
const CP = 100;

/** Pulsing ring at a figure vertex. */
const Spot: React.FC<{ p: P2; s: number }> = ({ p, s }) => {
  const f = useCurrentFrame();
  const v = pulse(f, s, 30);
  return v <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={20 + 30 * v} fill="none" stroke={C.violet} strokeWidth={7} opacity={v} />;
};

// ---------- scenes ----------
const HC = Ct(G1, HELD);

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (p: string) => wf(scene, 0, p);
  return (
    <>
      <Fig c={HC} l6={ease(f, w('five'), 10)} l8={ease(f, w('twelve'), 10)} lx={ease(f, w('mystery'), 10)} />
      <Tag x={PX + 160} y={360} color={C.violet} start={w('how many')} size={110}>
        Obtuse?
      </Tag>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => (
  <>
    <Fig c={HC} />
    <QCard x={PX - 40} y={150} w={910} s={2} m={[wf(scene, 1, 'side lengths'), wf(scene, 2, 'greater'), wf(scene, 3, 'how many')]} />
    <ChoiceRow x={PX - 40} y={640} start={(i) => 10 + i * 4} nudge={wf(scene, 3, 'here are')} />
  </>
);

const AngleCard: React.FC<{ x: number; th: number; label: string; tex: string; start: number; verdict: number; ok: boolean }> = ({ x, th, label, tex, start, verdict, ok }) => {
  const f = useCurrentFrame();
  const col = ok ? C.green : GREY;
  const v: P2 = [180, 125];
  const e: P2 = [v[0] + 105 * Math.cos(rad(th)), v[1] - 105 * Math.sin(rad(th))];
  return (
    <div style={{ position: 'absolute', left: x, top: 512, width: 360, height: 318, background: C.card, borderRadius: 28, boxShadow: '0 8px 30px rgba(30,40,80,0.08)', ...fadeUp(f, start) }}>
      <svg width={360} height={145} viewBox="0 0 360 145" style={{ marginTop: 6 }}>
        <line x1={v[0]} y1={v[1]} x2={310} y2={v[1]} stroke={GREY} strokeWidth={8} strokeLinecap="round" />
        <line x1={v[0]} y1={v[1]} x2={e[0]} y2={e[1]} stroke={GREY} strokeWidth={8} strokeLinecap="round" />
        {th === 90 ? <path d={`M ${v[0] + 30} ${v[1]} L ${v[0] + 30} ${v[1] - 30} L ${v[0]} ${v[1] - 30}`} fill="none" stroke={col} strokeWidth={7} /> : <path d={`M ${v[0] + 38} ${v[1]} A 38 38 0 0 0 ${v[0] + 38 * Math.cos(rad(th))} ${v[1] - 38 * Math.sin(rad(th))}`} fill="none" stroke={col} strokeWidth={8} strokeLinecap="round" />}
      </svg>
      <div style={{ textAlign: 'center', fontSize: 52, fontWeight: 900, color: col }}>{label}</div>
      <div style={{ textAlign: 'center', marginTop: 2 }}>
        <Tex tex={tex} size={56} />
      </div>
      <svg width={70} height={70} viewBox="0 0 64 64" style={{ position: 'absolute', right: -14, top: -18, opacity: ease(f, verdict, 8), transform: `scale(${0.6 + 0.4 * ease(f, verdict, 8)})` }}>
        <circle cx={32} cy={32} r={32} fill={ok ? C.green : C.red} />
        {ok ? <path d="M16 33 L28 44 L48 22" stroke="#fff" strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M20 20 L44 44 M44 20 L20 44" stroke="#fff" strokeWidth={8} strokeLinecap="round" />}
      </svg>
    </div>
  );
};

const Asked: SceneComponent = ({ scene }) => (
  <>
    <Fig g={{ ...G1, oy: 410 }} c={Ct({ ...G1, oy: 410 }, HELD)} />
    <AngleCard x={70} th={125} label="obtuse" tex={T`>\,90^\circ`} start={wf(scene, 0, 'an angle')} verdict={wf(scene, 0, 'called obtuse', 1)} ok />
    <AngleCard x={470} th={90} label="not obtuse" tex={T`=\,90^\circ`} start={wf(scene, 0, 'square corner')} verdict={wf(scene, 0, "doesn't")} ok={false} />
    <QCard x={PX - 40} y={150} w={910} />
    <ChoiceRow x={PX - 40} y={555} />
    <Tag x={PX - 40} y={690} w={910} color={C.violet} start={wf(scene, 1, 'count')}>
      Count whole numbers x with an obtuse angle
    </Tag>
  </>
);

const PauseView: React.FC<{ scene: Scene; variant?: boolean }> = ({ scene, variant }) => {
  const g: Geo = variant ? { ...G2, ox: 420, oy: 790 } : { ...G1, ox: 360, oy: 740 };
  return (
    <>
      {variant ? <Fig g={g} c={Ct(g, 75)} arc={0} /> : <Fig g={g} c={Ct(g, HELD)} arc={0} />}
      {variant ? <VCard x={90} y={140} w={1150} /> : <QCard x={90} y={140} w={1150} />}
      <Countdown scene={scene} seconds={5} x={1570} y={400} tick={TICK} />
      {!variant && <ChoiceRow x={1080} y={720} />}
    </>
  );
};

// ----- Solution 1 -----

const Hinge: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string) => wf(scene, i, p);
  const t = kf(f, [[0, HELD], [w(2, 'swing'), HELD], [w(2, 'door'), 35], [w(2, 'free end'), 125], [w(2, 'gap'), 75], [w(3, 'nearly'), 75], [w(3, 'just over'), 3], [w(3, 'wide open') - 4, 3], [w(3, 'almost') + 8, 176]]);
  const hs = w(4, 'from eight');
  const step = 8;
  const hopping = f >= hs;
  const hx = Math.min(16, 8 + Math.floor((f - hs) / step));
  const c = hopping ? Cx(G1, hx) : Ct(G1, t);
  const ghosts: Ghost[] = hopping ? Array.from({ length: Math.max(0, hx - 8) }, (_, i) => ({ c: Cx(G1, 8 + i), o: 0.3 })) : [];
  // line 0: keep the finished triangle on screen, then take it apart and build it
  const l1 = scene.lines[1].from;
  if (f < l1)
    return (
      <div style={{ opacity: 1 - ease(f, l1 - 10, 10) }}>
        <Fig c={HC} />
      </div>
    );
  return (
    <>
      <Fig
        c={c}
        ab={ease(f, w(1, 'lay'), 24)}
        ac={ease(f, w(1, 'attach'), 20)}
        cb={ease(f, w(2, 'gap'), 14)}
        arc={0.55 * ease(f, w(1, 'attach'), 16)}
        l8={ease(f, w(1, 'twelve'), 10)}
        l6={ease(f, w(1, 'five'), 10)}
        lx={ease(f, w(2, 'is x'), 10)}
        letters={ease(f, w(1, 'from a'), 10)}
        letC={ease(f, w(2, 'is c'), 10)}
        hinge={ease(f, w(0, 'hinge'), 10)}
        ghosts={ghosts}
      />
      <Eq y={220} start={w(3, 'seven')} tex={T`x > 12 - 5 = 7`} />
      <Eq y={350} start={w(3, 'seventeen')} tex={T`x < 5 + 12 = 17`} />
      <Strip o={ease(f, hs, 12)} tint={() => null} ring={(x) => pulse(f, hs + (x - 8) * step, 16)} />
      <Tag x={SX} y={766} color={C.primary} start={w(4, 'real triangles')}>
        real triangles
      </Tag>
    </>
  );
};

/** Strip tints in Solution 1: obtuse = green, right / acute = grey. */
const tints = (on: Record<number, number>, grey: Record<number, number> = {}) => (x: number): Tint => (on[x] > 0 ? [C.green, on[x]] : grey[x] > 0 ? [C.muted, grey[x]] : null);

const AngleA: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, skip = 0) => wf(scene, i, p, skip);
  const w14 = w(4, 'fourteen');
  const w15 = w(4, 'fifteen');
  const w16 = w(4, 'sixteen');
  const t = kf(f, [[0, HELD], [w(1, 'just past'), HELD], [w(1, 'ninety'), 101], [w(1, 'and at'), 101], [w(1, 'exactly'), 90], [w(4, 'open'), 90], [w(4, 'turns'), 101]]);
  const c = f >= w16 ? Cx(G1, 16) : f >= w15 ? Cx(G1, 15) : f >= w14 ? Cx(G1, 14) : Ct(G1, t);
  const legs = f >= w(1, 'legs') && f < w(3, 'x is thirteen', 2);
  const is13 = f >= w(3, 'x is thirteen', 2) && f < w(4, 'open');
  const e = (s: number) => ease(f, s, 10);
  return (
    <>
      <Fig c={c} mA={1} hl={legs ? { ab: C.blue, ac: C.violet } : is13 ? { cb: C.primary } : {}} xText={is13 ? '13' : 'x'}>
        <Spot p={S(G1, [0, 0])} s={w(0, 'at a')} />
      </Fig>
      <Strip o={1} tint={tints({ 14: e(w14), 15: e(w15), 16: e(w16) }, { 13: e(w(3, 'x is thirteen', 2)) })} />
      <Build y={180} parts={[[T`5^2 + 12^2`, w(2, 'five squared')], [T`= 25 + 144`, w(2, 'twenty five')], [T`= 169`, w(2, 'sixty nine')]]} />
      <Build y={300} parts={[[T`x^2 = 169`, w(3, 'x squared')], [T`\Rightarrow\; x = 13`, w(3, 'x is thirteen', 2)]]} />
      <Tag x={PX} y={430} color={C.violet} start={w(3, 'famous')}>
        the 5-12-13 triangle
      </Tag>
      <Tag x={PX} y={560} color={C.green} start={w(4, 'turns')}>
        angle A obtuse
      </Tag>
      <Tag x={cellX(13) - 34} y={766} color={GREY} start={w(3, 'x is thirteen', 2)}>
        right
      </Tag>
    </>
  );
};

const RIGHT_C = 65.38;
const AngleC: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, skip = 0) => wf(scene, i, p, skip);
  const w8 = w(4, 'eight');
  const w9 = w(4, 'nine');
  const w10 = w(4, 'and ten', 1) + 8;
  const t = kf(f, [[0, 136.47], [w(0, 'close'), 136.47], [w(0, 'wide') + 6, 42.83], [w(1, 'it hits'), 42.83], [w(1, 'degrees') + 6, RIGHT_C], [w(4, 'close'), RIGHT_C], [w(4, 'point') + 14, 54.9]]);
  const c = f >= w10 ? Cx(G1, 10) : f >= w9 ? Cx(G1, 9) : f >= w8 ? Cx(G1, 8) : Ct(G1, t);
  const legs = f >= w(1, 'x and') && f < w(2, 'then');
  const e = (s: number) => ease(f, s, 10);
  return (
    <>
      <Fig c={c} mC={1} hl={legs ? { ab: AMBER, ac: C.violet, cb: C.primary } : {}} />
      <Strip o={1} tint={tints({ 14: 1, 15: 1, 16: 1, 8: e(w8), 9: e(w9), 10: e(w10) }, { 13: 1 })} />
      <Tag x={PX} y={180} color={AMBER} start={w(1, 'long side')} until={w(2, 'then')}>
        the long side is 12
      </Tag>
      <Build y={180} parts={[[T`x^2 + 25 = 144`, w(2, 'x squared')], [T`\Rightarrow\; x^2 = 119`, w(2, 'one hundred nineteen')]]} />
      <Eq y={330} start={w(3, 'ten squared')} tex={T`10^2 = 100 < 119`} />
      <Eq y={460} start={w(3, 'eleven')} tex={T`11^2 = 121 > 119`} />
      <Tag x={PX} y={600} color={C.green} start={w(4, 'turns')}>
        angle C obtuse
      </Tag>
    </>
  );
};

const AngleB: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (p: string) => wf(scene, 0, p);
  return (
    <>
      <Fig c={Cx(G1, 9)} mB={ease(f, w('at b'), 10)} hl={f >= w('shortest') ? { ac: C.violet } : {}}>
        <Spot p={S(G1, [12, 0])} s={w('at b')} />
      </Fig>
      <Strip o={1} tint={tints({ 14: 1, 15: 1, 16: 1, 8: 1, 9: 1, 10: 1 }, { 13: 1 })} />
      <Tag x={PX} y={220} color={C.violet} start={w('shortest')}>
        B faces the shortest side, 5
      </Tag>
      <Tag x={PX} y={370} color={C.violet} start={w('smallest')}>
        so B is the smallest angle
      </Tag>
      <Tag x={PX} y={520} color={GREY} start={w('never')}>
        B is never obtuse
      </Tag>
    </>
  );
};

const Count1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const ws = sq(scene, 0, 'eight nine ten fourteen fifteen sixteen');
  const xs = [8, 9, 10, 14, 15, 16];
  const badge = wf(scene, 1, 'answer is c', 2);
  let cur = 0;
  ws.forEach((s, i) => { if (f >= s) cur = i; });
  return (
    <>
      <Fig c={Cx(G1, xs[cur])} mA={1} mC={1} />
      <Strip o={1} tint={tints({ 14: 1, 15: 1, 16: 1, 8: 1, 9: 1, 10: 1 }, { 13: 1 })} ring={(x) => (xs.includes(x) ? pulse(f, ws[xs.indexOf(x)]) : 0)} />
      <Build x={PX + 20} y={220} parts={[[T`8,\ 9,\ 10`, ws[0]], [T`\text{ and }\ 14,\ 15,\ 16`, ws[3]]]} color={C.green} />
      <Tag x={PX + 250} y={360} color={C.green} start={wf(scene, 1, 'six')} size={72}>
        6 values
      </Tag>
      <Confetti x={1400} y={620} start={badge} seed={5} />
      <Answer x={1400} y={620} value="C" start={badge} chime={CHIME} />
    </>
  );
};

// ----- Solution 2 -----

const Longest: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string) => wf(scene, i, p);
  const t = kf(f, [[0, 117.82], [w(1, 'if that'), 117.82], [w(1, 'ninety') + 6, 90], [w(2, 'open'), 90], [w(2, 'grows') + 6, 117.82]]);
  const more = f >= w(2, 'more');
  return (
    <>
      <Fig c={Ct(G1, t)} mA={1} hl={f >= w(0, 'longest side') && f < w(3, 'five') ? { cb: C.primary } : f >= w(3, 'five') && f < w(3, 'leaves') ? { ac: C.violet, ab: C.blue } : {}} />
      <Tag x={PX + 250} y={400} color={C.green} start={-20} until={w(0, 'the biggest') - 6} size={72}>
        C: 6 values
      </Tag>
      <Tag x={PX} y={220} color={C.violet} start={w(0, 'biggest')} until={w(1, 'if that')} size={52}>
        biggest angle
      </Tag>
      <Tag x={PX} y={340} color={C.primary} start={w(0, 'longest')} until={w(1, 'if that')} size={52}>
        is across from the longest side
      </Tag>
      <div style={{ position: 'absolute', left: PX - 20, top: 180, ...fadeUp(f, w(1, 'longest side')), background: C.card, border: `6px solid ${more ? C.green : C.violet}`, borderRadius: 28, padding: '12px 30px', whiteSpace: 'nowrap' }}>
        <Tex tex={more ? T`\text{longest}^2 > \text{side}^2 + \text{side}^2` : T`\text{longest}^2 = \text{side}^2 + \text{side}^2`} size={56} />
      </div>
      <Tag x={PX} y={330} color={AMBER} start={w(1, 'ninety')} until={w(2, 'open')}>
        angle exactly 90°
      </Tag>
      <Tag x={PX} y={330} color={C.green} start={w(2, 'obtuse')}>
        obtuse angle
      </Tag>
      <Eq y={440} start={w(3, 'five')} tex={T`5 < 12`} />
      <div style={{ position: 'absolute', left: PX, top: 560, display: 'flex', gap: 30 }}>
        {['Case 1', 'Case 2'].map((s, i) => (
          <div key={s} style={{ ...fadeUp(f, w(3, 'two cases') + i * 8), background: C.card, border: `6px solid ${C.violet}`, borderRadius: 24, padding: '12px 40px', fontSize: 56, fontWeight: 900 }}>
            {s}
          </div>
        ))}
      </div>
      <Tag x={PX} y={710} color={C.primary} start={w(3, 'eight')}>
        x: 8 to 16
      </Tag>
    </>
  );
};

const C1X = 150;
const C2X = 1040;
const Cases: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, skip = 0) => wf(scene, i, p, skip);
  const l1 = sq(scene, 1, 'eight nine ten', 'gives');
  const l2 = sq(scene, 3, 'fourteen fifteen sixteen', 'thirteen');
  return (
    <>
      <Tag x={C1X} y={150} color={C.violet} start={w(0, 'case one')}>
        Case 1: 12 is longest
      </Tag>
      <Eq x={C1X} y={260} start={w(0, 'one hundred forty four')} tex={T`144 > 25 + x^2`} />
      <Eq x={C1X} y={370} start={w(1, 'x squared')} tex={T`x^2 < 119`} />
      {[8, 9, 10].map((v, i) => (
        <Cell key={v} x={C1X + i * CP} y={500} n={v} color={C.green} o={ease(f, l1[i], 10)} />
      ))}
      <Tag x={C2X} y={150} color={C.violet} start={w(2, 'case two')}>
        Case 2: x is longest
      </Tag>
      <Eq x={C2X} y={260} start={w(2, 'x squared')} tex={T`x^2 > 25 + 144`} />
      <Build x={C2X} y={370} parts={[[T`x^2 > 169`, w(3, 'sixty nine')], [T`\Rightarrow\; x > 13`, w(3, 'thirteen')]]} />
      {[14, 15, 16].map((v, i) => (
        <Cell key={v} x={C2X + i * CP} y={500} n={v} color={C.green} o={ease(f, l2[i], 10)} />
      ))}
      <div style={{ position: 'absolute', left: 0, right: 0, top: 610, display: 'flex', justifyContent: 'center', ...fadeUp(f, w(4, 'three')) }}>
        <Tex tex={T`3 + 3 = 6`} size={84} />
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 740, textAlign: 'center', fontSize: 60, fontWeight: 900, color: C.green, opacity: ease(f, w(4, 'square'), 12) }}>
        Square and compare.
      </div>
    </>
  );
};

// ----- Traps -----

const TrapCard: React.FC<{ letter: string; value: string; start: number; until?: number; h?: number; children: React.ReactNode }> = ({ letter, value, start, until, h = 500, children }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  return (
    <div style={{ position: 'absolute', left: 230, top: 140, width: 1460, background: C.card, borderRadius: 32, overflow: 'hidden', boxShadow: '0 8px 30px rgba(30,40,80,0.08)', ...s, opacity: (s.opacity as number) * (until === undefined ? 1 : 1 - ease(f, until, 10)) }}>
      <div style={{ background: C.red, color: '#fff', padding: '12px 36px', display: 'flex', alignItems: 'center', gap: 22, fontSize: 52, fontWeight: 900 }}>
        <span style={{ width: 66, height: 66, borderRadius: 18, background: '#fff', color: C.red, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{letter}</span>
        {value}
      </div>
      <div style={{ height: h, position: 'relative' }}>
        <div style={{ position: 'absolute', left: 40, right: 40, top: 0 }}>{children}</div>
      </div>
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const n = (i: number, t = 0) => at(scene, i, t);
  const w = (i: number, p: string, skip = 0) => wf(scene, i, p, skip);
  const o = (s: number) => ease(f, s, 12);
  const nine = Array.from({ length: 9 }, (_, i) => i + 8);
  return (
    <>
      <TrapCard letter="A" value="3" start={n(0)} until={n(1)}>
        {[8, 9, 10].map((x, i) => (
          <Cell key={x} x={i * CP} y={40} n={x} color={C.muted} o={0.5 * o(w(0, 'skips'))} />
        ))}
        {[14, 15, 16].map((x, i) => (
          <Cell key={x} x={380 + i * CP} y={40} n={x} color={C.green} o={o(w(0, 'three'))} />
        ))}
        <Tag x={380} y={170} color={C.violet} start={w(0, 'x is')}>
          only: x is longest
        </Tag>
        <Tag x={0} y={300} color={C.red} start={w(0, 'skips')}>
          missed: 12 is longest
        </Tag>
      </TrapCard>

      <TrapCard letter="B" value="4" start={n(1)} until={n(2)}>
        {[8, 9, 10, 14, 15, 16].map((x, i) => (
          <Cell key={x} x={i * CP + (i > 2 ? 80 : 0)} y={40} n={x} color={C.green} o={o(w(1, 'four') + i * 2)} cross={x === 8 ? o(w(1, 'eight')) : x === 16 ? o(w(1, 'sixteen')) : 0} />
        ))}
        <Build x={0} y={190} parts={[[T`8 > 7`, w(1, 'but both')], [T`\quad 16 < 17`, w(1, 'make real')]]} />
        <Tag x={0} y={320} color={C.red} start={w(1, 'real triangles')}>
          both are real triangles
        </Tag>
      </TrapCard>

      <TrapCard letter="D" value="7" start={n(2)} until={n(3)}>
        {[8, 9, 10, 13, 14, 15, 16].map((x, i) => (
          <Cell key={x} x={i * CP} y={40} n={x} color={x === 13 ? AMBER : C.green} o={x === 13 ? o(w(2, 'thirteen')) : o(w(2, 'seven') + i * 2)} ring={x === 13 ? o(w(2, 'but that')) : 0} />
        ))}
        <svg width={720} height={330} viewBox="0 0 720 330" style={{ position: 'absolute', left: 0, top: 170, opacity: o(w(2, 'but that')) }}>
          <path d="M 70 230 L 646 230 L 70 -10 Z" transform="translate(0 30)" fill={AMBER} fillOpacity={0.12} stroke={C.ink} strokeWidth={6} strokeLinejoin="round" />
          <path d="M 70 260 L 106 260 L 106 224 L 70 224" fill={AMBER} fillOpacity={0.35} stroke={AMBER} strokeWidth={6} />
          <Label p={[30, 140]} text="5" color={C.violet} />
          <Label p={[360, 292]} text="12" color={GREY} />
          <Label p={[390, 105]} text="13" color={C.primary} />
        </svg>
        <Tag x={760} y={300} color={C.red} start={w(2, 'exactly')}>
          exactly 90°, not greater
        </Tag>
      </TrapCard>

      <TrapCard letter="E" value="8" start={n(3)}>
        {nine.map((x, i) => (
          <Cell key={x} x={i * CP} y={40} n={x} color={x === 13 || ((x === 11 || x === 12) && f >= w(3, 'eleven')) ? C.muted : C.green} o={o(w(3, 'eight') + i * 2)} cross={x === 13 ? o(w(3, 'thirteen')) : 0} ring={x === 11 || x === 12 ? o(w(3, 'acute')) : 0} />
        ))}
        <Build x={0} y={190} parts={[[T`144 < 25 + 121`, w(3, 'eleven')], [T`\qquad 144 < 25 + 144`, w(3, 'twelve')]]} />
        <Tag x={0} y={320} color={C.red} start={w(3, 'acute')}>
          11 and 12: acute triangles
        </Tag>
      </TrapCard>
    </>
  );
};

// ----- Variant -----

const Variant: SceneComponent = ({ scene }) => (
  <>
    <Fig g={G2} c={Ct(G2, 75)} arc={0} />
    <VCard x={PX - 40} y={150} w={910} s={2} m={wf(scene, 0, 'seven')} />
    <Tag x={PX - 40} y={620} color={C.violet} start={wf(scene, 1, 'how many')}>
      how many values of x?
    </Tag>
  </>
);

const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, skip = 0) => wf(scene, i, p, skip);
  const l1 = sq(scene, 2, 'four five six seven', 'gives');
  const l2 = sq(scene, 4, 'thirteen fourteen fifteen sixteen', 'so');
  return (
    <>
      <Tag x={630} y={360} w={660} size={64} color={C.violet} start={0} until={w(0, 'three') - 8}>
        sides 7, 10 and x
      </Tag>
      <Build x={650} y={140} parts={[[T`10 - 7 = 3 < x`, w(0, 'three')], [T`< 17 = 7 + 10`, w(0, 'seventeen')]]} />
      <Tag x={C1X} y={260} color={C.violet} start={w(1, 'case one')}>
        Case 1: 10 is longest
      </Tag>
      <Build x={C1X} y={370} parts={[[T`x^2 < 100 - 49`, w(1, 'x squared')], [T`= 51`, w(1, 'fifty one')]]} />
      <Eq x={C1X} y={470} start={w(2, 'seven squared')} tex={T`7^2 = 49 < 51`} />
      {[4, 5, 6, 7].map((v, i) => (
        <Cell key={v} x={C1X + i * CP} y={580} n={v} color={C.green} o={ease(f, l1[i], 10)} />
      ))}
      <Tag x={C2X} y={260} color={C.violet} start={w(3, 'case two')}>
        Case 2: x is longest
      </Tag>
      <Build x={C2X} y={370} parts={[[T`x^2 > 49 + 100`, w(3, 'x squared')], [T`= 149`, w(3, 'one hundred')]]} />
      <Eq x={C2X} y={470} start={w(4, 'twelve squared')} tex={T`12^2 = 144 < 149`} />
      {[13, 14, 15, 16].map((v, i) => (
        <Cell key={v} x={C2X + i * CP} y={580} n={v} color={C.green} o={ease(f, l2[i], 10)} />
      ))}
      <div style={{ position: 'absolute', left: 0, right: 0, top: 730, display: 'flex', justifyContent: 'center' }}>
        <div style={{ ...fadeUp(f, w(5, 'eight')), background: C.green, color: '#fff', borderRadius: 999, padding: '10px 60px', fontSize: 72, fontWeight: 900 }}>8 values</div>
      </div>
      <Confetti x={960} y={780} start={w(5, 'eight')} seed={7} />
    </>
  );
};

// ----- Recap -----

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string) => wf(scene, i, p);
  return (
    <>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 240, textAlign: 'center', ...fadeUp(f, w(0, 'obtuse')) }}>
        <div style={{ display: 'inline-block', background: C.card, border: `6px solid ${C.violet}`, borderRadius: 32, padding: '26px 56px', whiteSpace: 'nowrap' }}>
          <Tex tex={T`(\text{side across})^2 > \text{side}^2 + \text{side}^2`} size={72} />
        </div>
      </div>
      <Tag x={710} y={500} w={500} color={C.green} start={w(0, 'obtuse')} size={64}>
        obtuse angle
      </Tag>
      <SignOff start={at(scene, 1, 0.1)} text="Swing that door wide!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: PauseView,
  hinge: Hinge,
  angleA: AngleA,
  angleC: AngleC,
  angleB: AngleB,
  count1: Count1,
  longest: Longest,
  cases: Cases,
  traps: Traps,
  variant: Variant,
  try2: ({ scene }) => <PauseView scene={scene} variant />,
  'variant-ans': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// Thumbnail (`<slug>-thumb`): the hinge with a mystery third side. No angle mark, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={[<span key="a">Past</span>, <span key="b" style={{ color: C.primary }}>90°?</span>]}>
    <svg viewBox="50 250 870 380" style={{ width: '100%', height: '100%' }}>
      <ThumbFig />
    </svg>
  </ThumbFrame>
);

const ThumbFig: React.FC = () => {
  const g = G1;
  const A = S(g, [0, 0]);
  const B = S(g, [12, 0]);
  const c = S(g, Ct(g, HELD));
  const R = 5 * g.u;
  return (
    <>
      <path d={`M ${A[0] + R} ${A[1]} A ${R} ${R} 0 0 0 ${A[0] - R} ${A[1]}`} fill="none" stroke={C.violet} strokeWidth={5} strokeDasharray="3 15" strokeLinecap="round" opacity={0.6} />
      <path d={`M ${A[0]} ${A[1]} L ${B[0]} ${B[1]} L ${c[0]} ${c[1]} Z`} fill={C.violet} fillOpacity={0.09} />
      <line x1={A[0]} y1={A[1]} x2={c[0]} y2={c[1]} stroke={C.violet} strokeWidth={11} strokeLinecap="round" />
      <line x1={c[0]} y1={c[1]} x2={B[0]} y2={B[1]} stroke={C.primary} strokeWidth={11} strokeLinecap="round" />
      <line x1={A[0]} y1={A[1]} x2={B[0]} y2={B[1]} stroke={GREY} strokeWidth={11} strokeLinecap="round" />
      <circle cx={A[0]} cy={A[1]} r={16} fill={C.violet} />
      <circle cx={c[0]} cy={c[1]} r={15} fill={C.primary} stroke="#fff" strokeWidth={5} />
      <Label p={[(A[0] + B[0]) / 2, A[1] + 56]} text="12" color={GREY} size={64} />
      <Label p={[(A[0] + c[0]) / 2 - 42, (A[1] + c[1]) / 2]} text="5" color={C.violet} size={64} />
      <Label p={[(B[0] + c[0]) / 2 + 24, (B[1] + c[1]) / 2 - 42]} text="x" color={C.primary} size={64} />
    </>
  );
};
