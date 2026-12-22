import { staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, fadeUp, pop } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { NUNITO } from '../../lib/fonts';
import { Poly, Stage, type Pt } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Confetti, Mark, Text } from '../../lib/ui';
import { Audio, Sequence } from 'remotion';

export const SLUG = '2026-12-22-outside-bisector-ae';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const ON = -1000; // "already on screen"
const ORANGE = '#f28b1d';

// ---------- geometry (maths coordinates, y up) ----------
type Geo = { A: Pt; B: Pt; C: Pt; E: Pt; F: Pt; H: Pt; xk: number; lab: [string, string, string] };
const H15 = (3 * Math.sqrt(15)) / 2;
const MAIN: Geo = { B: [0, 0], C: [7, 0], A: [5.5, H15], E: [28, 0], F: [1.375, H15 / 4], H: [5.5, 0], xk: 0.35, lab: ['8', '6', '7'] };
const HV = Math.sqrt(15.75);
const VAR: Geo = { B: [0, 0], C: [5, 0], A: [4.5, HV], E: [15, 0], F: [1.5, HV / 3], H: [4.5, 0], xk: 0.3, lab: ['6', '4', '5'] };

const mk = (ox: number, oy: number, u: number) => (p: Pt): Pt => [ox + p[0] * u, oy - p[1] * u];
const W = mk(110, 700, 58); // wide: B..E across the screen
const Z = mk(90, 760, 85); // zoom on the small triangle, E off to the right
const V = mk(150, 700, 100); // variant
const CLIP = 940;
const PANEL = 1000;
const ZPANEL = 980;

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

type FigProps = {
  g: Geo;
  m: (p: Pt) => Pt;
  tri?: number;
  labs?: { ab?: number; ac?: number; bc?: number };
  pts?: number; // A, B, C point labels
  ext?: number; // dashed extension of BA past A
  outer?: number; // shaded outside angle
  bis?: number; // AE draws
  halves?: number; // two green equal arcs
  ePt?: number; // point E (+ line C to E)
  q?: { start: number; text: string };
  qT?: number;
  clip?: number;
  fade?: number;
  noX?: boolean;
  children?: React.ReactNode;
};

const labelPos = (g: Geo, m: (p: Pt) => Pt, which: 'ab' | 'ac' | 'bc'): Pt => {
  const [A, B, Cc] = [m(g.A), m(g.B), m(g.C)];
  const cen: Pt = [(A[0] + B[0] + Cc[0]) / 3, (A[1] + B[1] + Cc[1]) / 3];
  const [s, e] = which === 'ab' ? [A, B] : which === 'ac' ? [A, Cc] : [B, Cc];
  const c = mid(s, e);
  const u = unit(s, e);
  let n: Pt = [-u[1], u[0]];
  if ((c[0] - cen[0]) * n[0] + (c[1] - cen[1]) * n[1] < 0) n = [-n[0], -n[1]];
  return add(c, n, which === 'bc' ? 40 : 44);
};

const Fig: React.FC<FigProps> = ({ g, m, tri, labs = {}, pts, ext, outer, bis, halves, ePt, q, qT = 0.5, clip, fade = 1, noX, children }) => {
  const f = useCurrentFrame();
  const [A, B, Cc, E] = [m(g.A), m(g.B), m(g.C), m(g.E)];
  const X = m([g.A[0] + g.xk * (g.A[0] - g.B[0]), g.A[1] + g.xk * (g.A[1] - g.B[1])]);
  const uX = unit(A, X);
  const uC = unit(A, Cc);
  const uE = unit(A, E);
  const u = Math.abs(m([1, 0])[0] - m([0, 0])[0]);
  const rr = u > 70 ? 70 : u > 80 ? 70 : 56;
  const eo = ePt === undefined ? 0 : ease(f, ePt, 16);
  const body = (
    <g opacity={fade}>
      {ePt !== undefined && <Seg a={Cc} b={E} color={C.muted} width={7} p={eo} />}
      {ext !== undefined && !noX && <Seg a={A} b={X} color={C.muted} width={7} dash="14 10" p={ease(f, ext, 18)} />}
      {outer !== undefined && <Wedge v={A} a={X} b={Cc} r={u > 70 ? 120 : 100} color={C.violet} opacity={0.13 * ease(f, outer, 14)} />}
      {tri !== undefined && <Poly pts={[A, B, Cc]} color={C.ink} fill={C.primary} fillOpacity={0.09} width={8} progress={ease(f, tri, 18)} />}
      {bis !== undefined && <Seg a={A} b={E} color={C.violet} width={10} p={ease(f, bis, 24)} />}
      {halves !== undefined && (
        <>
          <Arc v={A} a={add(A, uX, 100)} b={add(A, uE, 100)} r={rr + 18} color={C.green} opacity={ease(f, halves, 10)} tick width={8} />
          <Arc v={A} a={add(A, uE, 100)} b={add(A, uC, 100)} r={rr + 18} color={C.green} opacity={ease(f, halves + 8, 10)} tick width={8} />
        </>
      )}
      {(['ab', 'ac', 'bc'] as const).map((k, i) => (
        <Lbl key={k} p={labelPos(g, m, k)} text={g.lab[i]} opacity={labs[k] === undefined ? 0 : ease(f, labs[k]!, 10)} />
      ))}
      {pts !== undefined && (
        <>
          <Lbl p={add(A, [-44, -28])} text="A" opacity={ease(f, pts, 10)} />
          <Lbl p={add(B, [-44, 6])} text="B" opacity={ease(f, pts, 10)} />
          <Lbl p={add(Cc, [36, -36])} text="C" opacity={ease(f, pts, 10)} />
        </>
      )}
      {ePt !== undefined && (
        <>
          <Dot p={E} color={C.violet} r={14} opacity={eo} />
          {(!clip || E[0] < clip) && <Lbl p={add(E, [14, -48])} text="E" color={C.violet} opacity={eo} />}
        </>
      )}
      {q && <Lbl p={add(lerp(A, E, qT), [-8, -56])} text={q.text} color={C.violet} size={q.text.length > 1 ? 54 : 96} opacity={ease(f, q.start, 10)} />}
      {children}
    </g>
  );
  return clip ? (
    <>
      <defs>
        <clipPath id="figclip">
          <rect x={0} y={0} width={clip} height={1080} />
        </clipPath>
      </defs>
      <g clipPath="url(#figclip)">{body}</g>
    </>
  ) : (
    body
  );
};

/** Everything of the question figure already on screen. */
const FULL = { tri: ON, labs: { ab: ON, ac: ON, bc: ON }, pts: ON, ext: ON, bis: ON, ePt: ON, q: { start: ON, text: '?' } };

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

const CHOICES = ['12\\sqrt{3}', '6\\sqrt{15}', '14\\sqrt{3}', '2\\sqrt{159}', '4\\sqrt{42}'];
const ChoiceRow: React.FC<{ y: number; start: (i: number) => number; hi?: number }> = ({ y, start, hi }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 150, top: y, display: 'flex', gap: 22 }}>
      {CHOICES.map((c, i) => {
        const on = hi === i;
        return (
          <div key={i} style={{ ...fadeUp(f, start(i), 10), background: on ? C.green : C.card, color: on ? '#fff' : C.ink, borderRadius: 18, padding: '10px 24px', fontSize: 44, fontWeight: 800, display: 'flex', alignItems: 'center', boxShadow: on ? '0 8px 26px rgba(33,196,93,0.4)' : '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ color: on ? '#fff' : C.muted, fontSize: 30, marginRight: 12, border: `3px solid ${on ? '#fff' : C.line}`, borderRadius: 10, padding: '0 8px' }}>{'ABCDE'[i]}</span>
            <Tex tex={c} size={48} color={on ? '#fff' : C.ink} />
          </div>
        );
      })}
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

const XStamp: React.FC<{ x: number; y: number; start: number; size?: number }> = ({ x, y, start, size = 120 }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  if (s <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, fontSize: size, fontWeight: 900, color: C.red, transform: `scale(${s}) rotate(-8deg)`, lineHeight: 1 }}>✗</div>;
};

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = pop(f, at(scene, 0, 0.55));
  return (
    <>
      <Stage>
        <Fig g={MAIN} m={W} {...FULL} />
      </Stage>
      <div style={{ position: 'absolute', left: 1170, top: 175, display: 'flex', alignItems: 'center', gap: 30, transform: `scale(${s})`, transformOrigin: 'left center', opacity: Math.min(1, s * 2) }}>
        <div style={{ background: C.card, border: `7px solid ${C.red}`, borderRadius: 30, padding: '10px 40px', boxShadow: '0 8px 28px rgba(239,67,67,0.18)' }}>
          <Tex tex="14\sqrt{3}\ ?" size={92} color={C.red} />
        </div>
      </div>
      <XStamp x={1600} y={160} start={at(scene, 1, 0.1)} />
      <div style={{ position: 'absolute', left: 1170, top: 330, ...fadeUp(f, at(scene, 1, 0.55)), display: 'flex', alignItems: 'center', gap: 20 }}>
        <div style={{ width: 84, height: 84, border: `7px dashed ${C.muted}`, borderRadius: 18 }} />
        <div style={{ fontSize: 44, fontWeight: 800, color: C.muted }}>one piece missing</div>
      </div>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l0 = at(scene, 0, 0.45);
  return (
    <>
      <Stage>
        <Fig
          g={MAIN}
          m={W}
          tri={0}
          pts={at(scene, 0, 0.2)}
          labs={{ ab: at(scene, 0, 0.5), ac: at(scene, 0, 0.7), bc: at(scene, 0, 0.9) }}
          ext={at(scene, 1, 0.1)}
          outer={at(scene, 1, 0.5)}
          bis={at(scene, 2, 0.25)}
          halves={at(scene, 2, 0.5)}
          ePt={at(scene, 2, 0.35)}
          q={{ start: at(scene, 3, 0.2), text: 'AE = ?' }}
          qT={0.62}
        />
      </Stage>
      <div style={{ position: 'absolute', left: PANEL, top: 110, width: 880, boxSizing: 'border-box', background: C.card, borderRadius: 32, padding: '24px 40px', fontSize: 42, fontWeight: 600, lineHeight: 1.36, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 4) }}>
        <span>In triangle <b>ABC</b>, </span>
        <span><Mark on={l0}>AB = 8</Mark>, <Mark on={at(scene, 0, 0.65)}>AC = 6</Mark> and <Mark on={at(scene, 0, 0.85)}>BC = 7</Mark>. </span>
        <span><Mark on={at(scene, 1, 0.1)}>Stretch BA past A.</Mark> </span>
        <span><Mark on={at(scene, 2, 0.15)}>The bisector of the outside angle at A meets line BC at E, past C.</Mark> </span>
        <span><Mark on={at(scene, 3, 0.05)}>How long is AE?</Mark></span>
      </div>
      <ChoiceRow y={770} start={(i) => (i < 3 ? at(scene, 4, 0.35 + i * 0.22) : at(scene, 5, 0.15 + (i - 3) * 0.45))} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [B, Cc, E] = [W(MAIN.B), W(MAIN.C), W(MAIN.E)];
  const t0 = at(scene, 0, 0.3);
  const pulse = (s: number) => 1 + 0.18 * Math.max(0, Math.sin(Math.min(1, Math.max(0, (f - s) / 24)) * Math.PI));
  return (
    <>
      <Stage>
        <Fig g={MAIN} m={W} {...FULL} ext={undefined} q={{ start: ON, text: '?' }}>
          <Seg a={Cc} b={E} color={C.amber} width={12} p={ease(f, t0, 20)} />
          <Lbl p={[mid(Cc, E)[0], 752]} text="E is out past C  →" color={C.amber} size={46} opacity={ease(f, t0 + 6, 10)} />
          <circle cx={B[0] + 0} cy={B[1]} r={0} />
        </Fig>
        <g transform={`translate(${labelPos(MAIN, W, 'ab')[0]} ${labelPos(MAIN, W, 'ab')[1]}) scale(${pulse(at(scene, 0, 0.2))})`}>
          <circle r={38} fill="none" stroke={C.green} strokeWidth={5} opacity={ease(f, at(scene, 0, 0.2), 8) * (1 - ease(f, at(scene, 0, 0.55), 10))} />
        </g>
      </Stage>
      <Card y={130} start={at(scene, 1, 0.1)} color={C.violet} x={PANEL} w={880} h={100}>
        <div style={{ width: 62, height: 62, borderRadius: 31, background: C.violet, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', marginRight: 24, fontSize: 40 }}>1</div>
        <div>find E</div>
      </Card>
      <Card y={260} start={at(scene, 1, 0.55)} color={C.violet} x={PANEL} w={880} h={100}>
        <div style={{ width: 62, height: 62, borderRadius: 31, background: C.violet, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', marginRight: 24, fontSize: 40 }}>2</div>
        <div>measure AE</div>
      </Card>
    </>
  );
};

const makePause = (fig: 'main' | 'var'): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>{fig === 'main' ? <Fig g={MAIN} m={W} {...FULL} /> : <Fig g={VAR} m={V} {...FULL} />}</Stage>
      <Countdown scene={scene} seconds={5} x={fig === 'main' ? 1560 : 1430} y={fig === 'main' ? 380 : 340} tick={TICK} />
      {fig === 'main' && <ChoiceRow y={770} start={() => ON} />}
      {fig === 'var' && (
        <Text x={110} y={120} w={780} size={46} weight={800} style={fadeUp(f, 4)}>
          AB = 6, AC = 4, BC = 5. AE = ?
        </Text>
      )}
    </>
  );
};

// ----- Step 1: where is E? (zoomed on the small triangle) -----
const FindEAngles: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = MAIN;
  const [A, B, Cc, F] = [Z(g.A), Z(g.B), Z(g.C), Z(g.F)];
  const E = Z(g.E);
  const X = Z([g.A[0] + 0.25 * (g.A[0] - g.B[0]), g.A[1] + 0.25 * (g.A[1] - g.B[1])]);
  const uX = unit(A, X);
  const uE = unit(A, E);
  const uC = unit(A, Cc);
  const uCA = unit(Cc, A);
  const uCF = unit(Cc, F);
  const uFA = unit(F, A);
  const uFC = unit(F, Cc);
  const l1 = at(scene, 1, 0.3);
  const l2 = at(scene, 2, 0.35);
  const l3 = at(scene, 3, 0.2);
  const l4 = at(scene, 4, 0.2);
  const l5 = at(scene, 5, 0.3);
  const l6 = at(scene, 6, 0.4);
  const Xend = add(A, uE, CLIP - 60 - A[0]);
  const Eend = [CLIP - 60, A[1] + (CLIP - 60 - A[0]) * (uE[1] / uE[0])] as Pt;
  const rEnd = Cc[0] + 240;
  const zl = (x: number): Pt => [x, Cc[1] + (x - Cc[0]) * (uE[1] / uE[0])];
  void Xend;
  const zig = ease(f, l3, 14) * (1 - ease(f, l4 + 20, 14));
  return (
    <>
      <Stage>
        <Fig g={g} m={Z} tri={ON} labs={{ ab: ON, ac: ON, bc: ON }} pts={ON} ext={ON} outer={ON} bis={ON} clip={CLIP} qT={0.1} ePt={ON} noX>
          <Seg a={A} b={X} color={C.muted} width={7} dash="14 10" />
          <Lbl p={add(X, [38, -8])} text="X" color={C.muted} opacity={1} />
          {/* parallel through C */}
          <Seg a={F} b={Cc} color={C.violet} width={8} dash="16 10" p={ease(f, l1, 22)} />
          <Seg a={Cc} b={zl(rEnd)} color={C.violet} width={8} dash="16 10" opacity={0.45 * ease(f, l1 + 10, 14)} />
          <Dot p={F} color={C.violet} r={13} opacity={ease(f, l1 + 16, 10)} />
          <Lbl p={add(F, [-42, -10])} text="F" color={C.violet} opacity={ease(f, l1 + 18, 10)} />
          <Chevrons a={A} b={Eend} color={C.violet} opacity={ease(f, l1 + 24, 10)} />
          <Chevrons a={F} b={Cc} color={C.violet} opacity={ease(f, l1 + 28, 10)} />
          {/* green equal arcs at A */}
          <Arc v={A} a={add(A, uX, 100)} b={add(A, uE, 100)} r={76} color={C.green} opacity={ease(f, l2, 10)} tick width={9} />
          <Arc v={A} a={add(A, uE, 100)} b={add(A, uC, 100)} r={76} color={C.green} opacity={ease(f, l2 + 10, 10)} tick width={9} />
          {/* Z shape through AC */}
          <Seg a={A} b={Cc} color={C.amber} width={13} opacity={0.75 * zig} />
          <Arc v={Cc} a={add(Cc, uCA, 100)} b={add(Cc, uCF, 100)} r={66} color={C.green} opacity={ease(f, l3 + 18, 10)} tick width={9} />
          {/* angle at F matches the XAE angle */}
          <Arc v={F} a={add(F, uFA, 100)} b={add(F, uFC, 100)} r={66} color={C.green} opacity={ease(f, l4, 10)} tick width={9} />
          <path d={`M ${add(A, add(uX, uE, 1), 50).join(' ')} Q ${(A[0] + F[0]) / 2 + 140} ${(A[1] + F[1]) / 2 - 20} ${add(F, add(uFA, uFC, 1), 50).join(' ')}`} stroke={C.green} strokeWidth={5} strokeDasharray="4 12" strokeLinecap="round" fill="none" opacity={ease(f, l4 + 8, 12) * 0.9} />
          {/* isosceles AFC */}
          <Poly pts={[A, F, Cc]} color={C.green} fill={C.green} fillOpacity={0.16} width={4} progress={ease(f, l5, 14)} />
          <Ticks a={A} b={F} n={2} color={C.green} opacity={ease(f, l5 + 8, 10)} />
          <Ticks a={A} b={Cc} n={2} color={C.green} opacity={ease(f, l5 + 12, 10)} />
          <Lbl p={add(lerp(F, A, 0.5), [58, 20])} text="6" color={C.green} opacity={ease(f, l5 + 16, 10)} />
          <Seg a={B} b={F} color={ORANGE} width={13} opacity={ease(f, l6, 12)} />
          <Lbl p={add(lerp(B, F, 0.5), [-42, 14])} text="2" color={ORANGE} opacity={ease(f, l6 + 8, 10)} />
          <Lbl p={[CLIP - 30, Eend[1] - 34]} text="E →" color={C.violet} size={44} opacity={1} />
        </Fig>
      </Stage>
      <Card y={110} start={at(scene, 0, 0.45)} color={C.violet} x={ZPANEL} h={96}><div>Trick: add a parallel line</div></Card>
      <Eq x={ZPANEL} y={228} start={l1} size={50} color={C.violet} tex="CF \parallel AE" />
      <Eq x={ZPANEL} y={316} start={l2} size={50} color={C.green} tex="\angle XAE = \angle EAC" />
      <Eq x={ZPANEL} y={404} start={l3} size={50} color={C.green} tex="\angle ACF = \angle EAC \quad (\text{Z shape})" />
      <Eq x={ZPANEL} y={492} start={l4} size={50} color={C.green} tex="\angle AFC = \angle XAE" />
      <Eq x={ZPANEL} y={580} start={l5} size={52} color={C.green} tex="AF = AC = 6" />
      <Eq x={ZPANEL} y={684} start={l6} size={56} color={ORANGE} tex="BF = 8 - 6 = 2" />
    </>
  );
};

const FindECopy: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = MAIN;
  const [A, B, Cc, E, F] = [W(g.A), W(g.B), W(g.C), W(g.E), W(g.F)];
  const l1 = at(scene, 1, 0.3);
  const l2 = at(scene, 2, 0.45);
  const l3 = at(scene, 3, 0.2);
  const l4 = at(scene, 4, 0.2);
  const l5 = at(scene, 5, 0.1);
  const rowsOut = 1 - ease(f, l4 - 6, 12);
  const glow = ease(f, l5, 10) * (1 - ease(f, l5 + 50, 20) * 0.4);
  const yb = 700;
  return (
    <>
      <Stage>
        <Fig g={g} m={W} tri={ON} labs={{ ab: ON, ac: ON, bc: ON }} pts={ON} bis={ON} ePt={ON} noX ext={undefined}>
          <Poly pts={[A, B, E]} color={C.violet} fill={C.violet} fillOpacity={0.07} width={6} progress={ease(f, at(scene, 0, 0.1), 20)} />
          <Poly pts={[B, F, Cc]} color={ORANGE} fill={ORANGE} fillOpacity={0.2} width={8} progress={ease(f, at(scene, 0, 0.35), 20)} />
          <Dot p={F} color={ORANGE} r={12} opacity={ease(f, at(scene, 0, 0.35), 10)} />
          <Lbl p={add(F, [-30, -34])} text="F" color={ORANGE} opacity={ease(f, at(scene, 0, 0.4), 10)} />
          <Arc v={B} a={add(B, unit(B, A), 100)} b={add(B, [1, 0], 100)} r={76} color={C.green} opacity={ease(f, at(scene, 0, 0.6), 10)} width={8} />
          <Chevrons a={F} b={Cc} color={ORANGE} opacity={ease(f, at(scene, 0, 0.75), 10)} />
          <Chevrons a={A} b={E} color={C.violet} opacity={ease(f, at(scene, 0, 0.75), 10)} />
          <Bracket a={[Cc[0], yb + 40]} b={[E[0], yb + 40]} color={C.violet} label="CE = 21" start={l3} />
          <Bracket a={[B[0], yb + 95]} b={[E[0], yb + 95]} color={C.violet} label="BE = 28" start={l2 + 12} />
          <g opacity={glow}>
            <circle cx={E[0]} cy={E[1]} r={26} fill="none" stroke={C.red} strokeWidth={6} />
          </g>
        </Fig>
      </Stage>
      <Eq y={115} start={l1} size={50} color={ORANGE} opacity={rowsOut} tex="BF : BA = 2 : 8 = 1 : 4" />
      <Eq y={200} start={l2 - 6} size={50} opacity={rowsOut} tex="BC = \tfrac{1}{4}\,BE" />
      <Eq y={285} start={l2 + 14} size={52} color={C.violet} opacity={rowsOut} tex="BE = 4 \times 7 = 28" />
      <Eq y={370} start={l3 + 6} size={52} color={C.violet} opacity={rowsOut} tex="CE = 28 - 7 = 21" />
      <Card y={110} start={l4} color={C.green} h={100}><Tex tex="EB : EC = AB : AC" size={52} /></Card>
      <Eq y={228} start={l4 + 14} size={52} color={C.green} tex="28 : 21 = 8 : 6" />
      <Card y={330} start={l5} color={C.red} h={100}><div style={{ color: C.red, fontSize: 44 }}>8 : 6 does NOT split the 7 ✗</div></Card>
    </>
  );
};

// ----- Solution 1: drop a height -----
const Sol1Height: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = MAIN;
  const [A, B, Cc, H] = [Z(g.A), Z(g.B), Z(g.C), Z(g.H)];
  const l0 = at(scene, 0, 0.35);
  const l1 = at(scene, 1, 0.3);
  const l2 = at(scene, 2, 0.3);
  const l3 = at(scene, 3, 0.3);
  const l4 = at(scene, 4, 0.1);
  const l4b = at(scene, 4, 0.55);
  const l5 = at(scene, 5, 0.3);
  const l5b = at(scene, 5, 0.6);
  const l6 = at(scene, 6, 0.35);
  const lab7 = 1 - ease(f, l1, 10);
  const xLab = f >= l5b ? '11/2' : 'x';
  return (
    <>
      <Stage>
        <Fig g={g} m={Z} tri={ON} labs={{ ab: ON, ac: ON }} pts={ON} ext={ON} outer={ON} bis={ON} clip={CLIP} qT={0.1} ePt={ON} noX>
          <Lbl p={labelPos(g, Z, 'bc')} text="7" opacity={lab7} />
          <Seg a={A} b={Z([g.A[0] + 0.25 * (g.A[0] - g.B[0]), g.A[1] + 0.25 * (g.A[1] - g.B[1])])} color={C.muted} width={7} dash="14 10" />
          <Lbl p={[CLIP - 30, A[1] + (CLIP - 60 - A[0]) * (unit(A, Z(g.E))[1] / unit(A, Z(g.E))[0]) - 34]} text="E →" color={C.violet} size={44} />
          <Poly pts={[A, B, H]} color={C.blue} fill={C.blue} fillOpacity={0.17} width={4} progress={ease(f, l2, 14)} />
          <Poly pts={[A, H, Cc]} color={C.amber} fill={C.amber} fillOpacity={0.2} width={4} progress={ease(f, l3, 14)} />
          <Seg a={A} b={H} color={C.red} width={10} p={ease(f, l0, 18)} />
          <RightMark v={H} a={A} b={Cc} opacity={ease(f, l0 + 16, 10)} />
          <Dot p={H} color={C.red} r={11} opacity={ease(f, l0 + 14, 10)} />
          <Lbl p={add(H, [10, -150])} text="" opacity={0} />
          <Lbl p={add(H, [-36, -30])} text="H" color={C.red} opacity={ease(f, l0 + 18, 10)} />
          <Lbl p={[(B[0] + H[0]) / 2 - 20, 850]} text="" opacity={0} />
          <Lbl p={[(B[0] + H[0]) / 2, B[1] + 44]} text={xLab} color={C.blue} opacity={ease(f, l1, 10)} />
          <Lbl p={[(H[0] + Cc[0]) / 2 + 30, Cc[1] + 44]} text="7 − x" color={C.amber} opacity={ease(f, l1 + 10, 10)} size={44} />
          <Lbl p={[(B[0] + Cc[0]) / 2 - 130, B[1] + 44]} text="" opacity={0} />
        </Fig>
      </Stage>
            <Eq x={ZPANEL} y={110} start={l2} size={52} color={C.blue} tex="AH^2 = 64 - x^2" />
      <Eq x={ZPANEL} y={200} start={l3} size={52} color={C.amber} tex="AH^2 = 36 - (7 - x)^2" />
      <Eq x={ZPANEL} y={292} start={l4} size={48} tex="64 - \cancel{x^2} = 36 - (49 - 14x + \cancel{x^2})" />
      <Eq x={ZPANEL} y={376} start={l4b} size={52} tex="64 = 36 - 49 + 14x = 14x - 13" />
      <Eq x={ZPANEL} y={472} start={l5} size={52} tex="14x = 77" />
      <Eq x={ZPANEL} y={560} start={l5b} size={54} color={C.blue} tex="x = \dfrac{11}{2} = 5.5" />
      <Eq x={ZPANEL} y={690} start={l6} size={52} color={C.red} tex="AH^2 = 64 - \dfrac{121}{4} = \dfrac{135}{4}" />
    </>
  );
};

const Sol1Finish: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = MAIN;
  const [A, H, E] = [W(g.A), W(g.H), W(g.E)];
  const l0 = at(scene, 0, 0.45);
  const l1 = at(scene, 1, 0.3);
  const l2 = at(scene, 2, 0.35);
  const l3 = at(scene, 3, 0.1);
  const done = at(scene, 3, 0.97);
  return (
    <>
      <Stage>
        <Fig g={g} m={W} tri={ON} labs={{ ab: ON, ac: ON, bc: ON }} pts={ON} bis={ON} ePt={ON} noX ext={undefined}>
          <Poly pts={[A, H, E]} color={C.red} fill={C.red} fillOpacity={0.1} width={5} progress={ease(f, l1 - 20, 16)} />
          <Seg a={A} b={H} color={C.red} width={9} />
          <RightMark v={H} a={A} b={E} opacity={1} />
          <Dot p={H} color={C.red} r={11} />
          <Lbl p={add(H, [-36, -30])} text="H" color={C.red} />
          <Bracket a={[H[0], 738]} b={[E[0], 738]} color={C.red} label="HE = 45/2" start={l0 - 12} size={42} />
        </Fig>
      </Stage>
      <Eq y={100} start={l0} size={50} tex="HE = 28 - \dfrac{11}{2} = \dfrac{45}{2}" />
      <Eq y={235} start={l1} size={50} tex="AE^2 = \dfrac{2025}{4} + \dfrac{135}{4}" />
      <Eq y={365} start={l2} size={52} tex="= \dfrac{2160}{4} = 540" />
      <Eq x={110} y={105} start={l3} size={56} color={C.green} tex="540 = 36 \times 15" />
      <AnswerBadge x={1650} y={475} tex="AE = 6\sqrt{15}" start={done} />
      <Confetti x={1650} y={475} start={done} seed={11} />
      <ChoiceRow y={770} start={() => ON} hi={f >= done ? 1 : undefined} />
    </>
  );
};

// ----- Solution 2: Stewart -----
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = MAIN;
  const [A, B, Cc, E] = [W(g.A), W(g.B), W(g.C), W(g.E)];
  const l0 = at(scene, 0, 0.5);
  const l1 = at(scene, 1, 0.2);
  const l2 = at(scene, 2, 0.3);
  const l3 = at(scene, 3, 0.3);
  const l4 = at(scene, 4, 0.2);
  const l5 = at(scene, 5, 0.25);
  const l6 = at(scene, 6, 0.3);
  const l7 = at(scene, 7, 0.1);
  const rowsOut = 1 - ease(f, l5 - 8, 12);
  const pair = ease(f, l1, 16);
  return (
    <>
      <Stage>
        <Fig g={g} m={W} tri={ON} labs={{ ab: ON, ac: ON }} pts={ON} bis={ON} ePt={ON} noX ext={undefined}>
          <Poly pts={[A, B, E]} color={C.ink} fill={C.primary} fillOpacity={0.05} width={5} progress={ease(f, at(scene, 0, 0.05), 20)} />
          <Seg a={A} b={Cc} color={C.amber} width={11} p={ease(f, at(scene, 0, 0.3), 14)} />
          <Bracket a={[B[0], 740]} b={[Cc[0], 740]} color={C.violet} label="7" start={l0} />
          <Bracket a={[Cc[0], 740]} b={[E[0], 740]} color={ORANGE} label="21" start={l0 + 8} />
          {/* colour pairs: AB with CE, AE with BC */}
          <Seg a={A} b={B} color={ORANGE} width={12} p={pair} />
          <Seg a={Cc} b={E} color={ORANGE} width={12} p={pair} />
          <Seg a={A} b={E} color={C.violet} width={12} p={pair} />
          <Seg a={B} b={Cc} color={C.violet} width={12} p={pair} />
          <Bracket a={[B[0], 795]} b={[E[0], 795]} color={C.muted} label="28" start={l2} />
        </Fig>
      </Stage>
      <Eq y={105} start={l1 + 12} size={50} opacity={rowsOut} tex="{\color{#f28b1d}64 \times 21} + {\color{#7b61ff}AE^2 \times 7}" />
      <Eq y={190} start={l2} size={50} opacity={rowsOut} tex="= 28 \times (36 + 7 \times 21)" />
      <Eq y={275} start={l3} size={50} opacity={rowsOut} tex="\div 7:\ 192 + AE^2 = 732" />
      <Eq y={360} start={l4} size={54} color={C.green} opacity={rowsOut} tex="AE^2 = 540 \ \checkmark" />
      <Eq y={115} start={l5} size={54} tex="540 = {\color{#7b61ff}28 \times 21} - {\color{#f28b1d}8 \times 6}" />
      <Card y={225} start={l6} color={C.green} h={104}><Tex tex="AE^2 = EB \cdot EC - AB \cdot AC" size={52} /></Card>
      <Card y={350} start={l7} color={C.violet} h={150} w={880}><div style={{ fontSize: 40, lineHeight: 1.25 }}>Every piece along the base known? Pick Stewart. No height needed.</div></Card>
    </>
  );
};

// ----- Traps -----
const TrapCard: React.FC<{ y: number; start: number; letter: string; tex: string; slot?: number; tag?: number; tagText?: string }> = ({ y, start, letter, tex, slot, tag, tagText }) => {
  const f = useCurrentFrame();
  const flash = slot === undefined ? 0 : ease(f, slot, 10) * (0.55 + 0.45 * Math.sin(Math.max(0, f - slot) / 4));
  return (
    <Card y={y} start={start} color={C.red} h={92} x={PANEL - 60} w={940}>
      <div style={{ color: C.red, fontSize: 30, border: `3px solid ${C.red}`, borderRadius: 10, padding: '0 10px', marginRight: 18 }}>{letter}</div>
      <div style={{ whiteSpace: 'nowrap', flexShrink: 0 }}><Tex tex={tex} size={48} /></div>
      {slot !== undefined && tag !== undefined && <div style={{ marginLeft: 18, opacity: flash * (1 - ease(f, tag - 4, 8)), border: `4px dashed ${C.red}`, borderRadius: 14, padding: '0 12px', color: C.red, fontSize: 40, whiteSpace: 'nowrap', position: 'absolute', left: 680 }}>− 8 · 6</div>}
      {tag !== undefined && <div style={{ marginLeft: 18, opacity: ease(f, tag, 10), color: C.red, fontSize: 40, whiteSpace: 'nowrap' }}>{tagText}</div>}
      <div style={{ marginLeft: 'auto', color: C.red, fontSize: 52, fontWeight: 900 }}>✗</div>
    </Card>
  );
};

const NL = (v: number): number => 120 + ((v - 400) / 300) * 740;

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = MAIN;
  const [A, B, Cc, H, E] = [W(g.A), W(g.B), W(g.C), W(g.H), W(g.E)];
  void B;
  const l3 = at(scene, 3, 0.35);
  const l4 = at(scene, 4, 0.2);
  const l5 = at(scene, 5, 0.25);
  const l6 = at(scene, 6, 0.3);
  const l7 = at(scene, 7, 0.12);
  const rowsOut = 1 - ease(f, l7 - 4, 12);
  const nl = ease(f, l7 - 4, 14);
  const dots: { v: number; c: string }[] = [
    { v: 432, c: C.red },
    { v: 588, c: C.red },
    { v: 636, c: C.red },
    { v: 672, c: C.red },
  ];
  return (
    <>
      <Stage>
        <Fig g={g} m={W} tri={ON} labs={{ ab: ON, ac: ON, bc: ON }} pts={ON} bis={ON} ePt={ON} noX ext={undefined}>
          <Poly pts={[A, H, E]} color={C.red} fill={C.red} fillOpacity={0.1} width={5} progress={ease(f, l3 - 26, 16) * (1 - ease(f, l5 - 4, 8))} />
          <Poly pts={[A, H, Cc]} color={C.amber} fill={C.amber} fillOpacity={0.2} width={5} progress={ease(f, l5, 14) * (1 - ease(f, l7, 10))} />
          <Seg a={A} b={H} color={C.red} width={8} opacity={ease(f, l3 - 26, 10) * (1 - ease(f, l7, 10))} />
          <RightMark v={H} a={A} b={Cc} opacity={ease(f, l3 - 26, 10) * (1 - ease(f, l7, 10))} />
          <Lbl p={add(H, [0, 44])} text="H" color={C.red} opacity={ease(f, l3 - 26, 10)} />
        </Fig>
        <g opacity={nl}>
          <line x1={NL(400)} y1={205} x2={NL(700)} y2={205} stroke={C.ink} strokeWidth={6} strokeLinecap="round" />
          {[400, 700].map((v) => (
            <g key={v}>
              <line x1={NL(v)} y1={192} x2={NL(v)} y2={218} stroke={C.ink} strokeWidth={5} />
              <Lbl p={[NL(v), 252]} text={String(v)} color={C.muted} size={44} />
            </g>
          ))}
          <rect x={NL(506)} y={178} width={NL(542) - NL(506)} height={54} rx={10} fill={C.green} opacity={0.35 * ease(f, l7 + 10, 14)} stroke={C.green} strokeWidth={4} />
          <Lbl p={[(NL(506) + NL(542)) / 2, 262]} text="506 – 542" color={C.green} size={40} opacity={ease(f, l7 + 10, 10)} />
          {dots.map((d, i) => (
            <g key={d.v} opacity={ease(f, l7 + 20 + i * 8, 10)}>
              <circle cx={NL(d.v)} cy={205} r={13} fill={d.c} stroke={C.bg} strokeWidth={4} />
              <Lbl p={[NL(d.v), 148]} text={String(d.v)} color={d.c} size={44} />
            </g>
          ))}
          <g opacity={ease(f, l7 + 6, 10)}>
            <circle cx={NL(540)} cy={205} r={15} fill={C.green} stroke={C.bg} strokeWidth={4} />
            <Lbl p={[NL(540) - 4, 148]} text="540" color={C.green} size={44} />
          </g>
        </g>
      </Stage>
      <Eq x={110} y={105} start={l3} size={46} color={C.red} opacity={rowsOut} tex="AE^2 > HE^2 \approx 506" />
      <Eq x={110} y={175} start={l5 + 8} size={46} color={C.amber} opacity={rowsOut} tex="AH < AC = 6" />
      <Eq x={110} y={245} start={l6} size={46} color={C.amber} opacity={rowsOut} tex="AE^2 < HE^2 + 36 \approx 542" />
      <TrapCard y={100} start={at(scene, 0, 0.55)} letter="C" tex="14\sqrt{3} \to 588 = 28 \times 21" slot={at(scene, 1, 0.3)} tag={l7 + 40} tagText="> 542" />
      <TrapCard y={198} start={at(scene, 2, 0.35)} letter="D" tex="2\sqrt{159} \to 636 = 588 + 48" tag={l7 + 50} tagText="> 542" />
      <TrapCard y={296} start={at(scene, 4, 0.35)} letter="A" tex="12\sqrt{3} \to 432 < 506" tag={at(scene, 4, 0.6)} tagText="too short" />
      <TrapCard y={394} start={at(scene, 7, 0.12)} letter="E" tex="4\sqrt{42} \to 672 > 542" tag={at(scene, 7, 0.4)} tagText="too long" />
    </>
  );
};

// ----- Variant -----
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        <Fig g={VAR} m={V} tri={0} pts={at(scene, 0, 0.1)} labs={{ ab: at(scene, 0, 0.35), ac: at(scene, 0, 0.5), bc: at(scene, 0, 0.65) }} ext={at(scene, 0, 0.45)} outer={at(scene, 0, 0.6)} bis={at(scene, 0, 0.7)} ePt={at(scene, 0, 0.75)} q={{ start: at(scene, 0, 0.85), text: '?' }} />
      </Stage>
      <Text x={110} y={120} w={780} size={46} weight={800} style={fadeUp(f, 6)}>
        AB = 6, AC = 4, BC = 5. AE = ?
      </Text>
    </>
  );
};

const VariantSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = VAR;
  const [A, B, Cc, E, F] = [V(g.A), V(g.B), V(g.C), V(g.E), V(g.F)];
  const l0 = at(scene, 0, 0.12);
  const l0b = at(scene, 0, 0.45);
  const l0c = at(scene, 0, 0.8);
  const l1 = at(scene, 1, 0.2);
  const l2 = at(scene, 2, 0.15);
  const done = at(scene, 2, 0.95);
  return (
    <>
      <Stage>
        <Fig g={g} m={V} tri={ON} labs={{ ab: ON, ac: ON, bc: ON }} pts={ON} bis={ON} ePt={ON} noX ext={undefined}>
          <Seg a={F} b={Cc} color={ORANGE} width={8} dash="16 10" p={ease(f, l0, 16)} />
          <Dot p={F} color={ORANGE} r={12} opacity={ease(f, l0 + 10, 10)} />
          <Lbl p={add(F, [-36, -34])} text="F" color={ORANGE} opacity={ease(f, l0 + 10, 10)} />
          <Seg a={B} b={F} color={ORANGE} width={13} opacity={ease(f, l0b, 10)} />
          <Bracket a={[Cc[0], 750]} b={[E[0], 750]} color={C.violet} label="CE = 10" start={l0c} />
          <Bracket a={[B[0], 805]} b={[E[0], 805]} color={C.violet} label="BE = 15" start={l0b + 10} />
        </Fig>
      </Stage>
      <Eq y={105} start={l0b - 6} size={48} color={ORANGE} tex="AF = 4,\ BF = 2 = \tfrac{1}{3}\,BA" />
      <Eq y={190} start={l0c - 16} size={48} color={C.violet} tex="BE = 3 \times 5 = 15,\ CE = 10" />
      <Eq y={275} start={l1} size={50} tex="AE^2 = 15 \times 10 - 6 \times 4 = 126" />
      <Eq y={360} start={l2} size={52} color={C.green} tex="126 = 9 \times 14" />
      <AnswerBadge x={1640} y={490} tex="AE = 3\sqrt{14}" start={done} />
      <Confetti x={1640} y={490} start={done} seed={13} />
    </>
  );
};

// ----- Recap -----
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const o = fadeTo(f, at(scene, 2, 0.05), 0);
  return (
    <>
      <div style={{ opacity: o }}>
        <Stage>
          <Fig g={MAIN} m={W} {...FULL} q={undefined} />
        </Stage>
        <Card y={110} start={at(scene, 0, 0.3)} color={C.green} h={150}>
          <div>
            <Tex tex="EB : EC = AB : AC" size={54} />
            <div style={{ fontSize: 34, color: C.muted, marginTop: 2 }}>outside bisector</div>
          </div>
        </Card>
        <Card y={290} start={at(scene, 1, 0.2)} color={C.violet} h={150}>
          <div style={{ fontSize: 38, lineHeight: 1.3 }}>
            <div>Height + Pythagoras, or Stewart:</div>
            <Tex tex="AE^2 = EB \cdot EC - AB \cdot AC" size={50} />
          </div>
        </Card>
      </div>
      <SignOff start={at(scene, 2, 0.1)} text="Now go try the variant again without me!" />
      <Confetti x={960} y={380} start={at(scene, 2, 0.2)} seed={3} />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause('main'),
  'find-e-angles': FindEAngles,
  'find-e-copy': FindECopy,
  'sol1-height': Sol1Height,
  'sol1-finish': Sol1Finish,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: makePause('var'),
  'variant-sol': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the trap hook + the figure, no answer, no captions.
export const Thumb: React.FC = () => {
  const m = mk(40, 590, 66);
  const g = MAIN;
  const [A, B, Cc] = [m(g.A), m(g.B), m(g.C)];
  const X = m([g.A[0] + 0.3 * g.A[0], g.A[1] * 1.3]);
  const uX = unit(A, X);
  const uC = unit(A, Cc);
  const slope = 0.2585;
  const end: Pt = [660, A[1] + (660 - A[0]) * slope];
  const uE = unit(A, end);
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Think It’s', <span key="n"><span style={{ color: C.red }}>14√3</span>?</span>]}>
      <svg viewBox="0 0 680 650" style={{ width: '100%', height: '100%' }}>
        <Wedge v={A} a={X} b={Cc} r={120} color={C.violet} opacity={0.13} />
        <Seg a={A} b={X} color={C.muted} width={8} dash="14 10" />
        <Seg a={Cc} b={[670, Cc[1]]} color={C.muted} width={8} />
        <Poly pts={[A, B, Cc]} color={C.ink} fill={C.primary} fillOpacity={0.12} width={10} />
        <Seg a={A} b={end} color={C.violet} width={13} />
        <Arc v={A} a={add(A, uX, 100)} b={add(A, uE, 100)} r={74} color={C.green} width={10} opacity={1} tick />
        <Arc v={A} a={add(A, uE, 100)} b={add(A, uC, 100)} r={74} color={C.green} width={10} opacity={1} tick />
        <Lbl p={[A[0] + 54 + 60, A[1] + 70 + 80]} text="" opacity={0} />
        <Lbl p={[(A[0] + B[0]) / 2 - 44, (A[1] + B[1]) / 2 + 6]} text="8" size={56} />
        <Lbl p={[(A[0] + Cc[0]) / 2 + 48, (A[1] + Cc[1]) / 2 + 10]} text="6" size={56} />
        <Lbl p={[(B[0] + Cc[0]) / 2, B[1] + 48]} text="7" size={56} />
        <Lbl p={[560, A[1] + (560 - A[0]) * slope - 66]} text="?" color={C.violet} size={120} />
      </svg>
    </ThumbFrame>
  );
};
