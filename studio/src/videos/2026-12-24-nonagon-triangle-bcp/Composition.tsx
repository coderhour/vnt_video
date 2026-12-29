import { Audio, AbsoluteFill, Sequence, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type Scene, type SceneComponent, type Timeline, Explainer, at } from '../../lib/Explainer';
import { Poly, Stage, type Pt } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Confetti, Mark } from '../../lib/ui';
import WORDS from './words.json';

export const SLUG = '2026-12-24-nonagon-triangle-bcp';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`);
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const GREEN = C.primary; // the equilateral triangle, 60 degree marks
const VIO = C.violet; // the isosceles triangle PBC
const RED = C.red; // traps
const OK = C.green; // answers
const AMB = C.amber; // the asked angle
const INK = C.ink;
const FONT = 'Nunito, sans-serif';
const INF = 1e9;

// ---------- word timing (words.json) ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] => {
  const w = (WORDS as unknown as Words)[`${s.id}:${i}`];
  if (!w) throw new Error(`no words for ${s.id}:${i}`);
  return w.flatMap(([x, f]) => x.split('-').map((p): [string, number] => [p, f]));
};
/** Scene-relative frame of a spoken phrase in line i (skip = which word of the phrase, off = frames after). Throws if not spoken. */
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
/** Frame just after the last spoken word of line i (the answer chime goes here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

// ---------- geometry: the bank's figure, y down ----------
type G = Record<string, Pt>;
const BANK9: G = {
  A: [96.7, 223.1],
  B: [163.3, 223.1],
  C: [214.4, 180.2],
  D: [226, 114.6],
  E: [192.7, 56.8],
  F: [130, 34],
  G: [67.3, 56.8],
  H: [34, 114.6],
  I: [45.6, 180.2],
  P: [130, 165.3],
};
/** Regular 10-gon, same side length and the same A, B; P above AB. */
const BANK10: G = (() => {
  const g: G = {};
  let p: Pt = [96.7, 223.1];
  'ABCDEFGHIJ'.split('').forEach((n, k) => {
    g[n] = p;
    const th = (-k * 36 * Math.PI) / 180;
    p = [p[0] + 66.6 * Math.cos(th), p[1] + 66.6 * Math.sin(th)];
  });
  g.P = [130, 223.1 - (66.6 * Math.sqrt(3)) / 2];
  return g;
})();
const GON9 = 'ABCDEFGHI'.split('');
const GON10 = 'ABCDEFGHIJ'.split('');
type Tf = (n: string | Pt) => Pt;
/** Bank to pixels: the middle of AB (x = 130) lands on cx and the top of the polygon on `top`, k px per unit. */
const mkG = (g: G, names: string[], cx: number, top: number, k: number): Tf => {
  const minY = Math.min(...names.map((n) => g[n][1]));
  return (n) => {
    const p = typeof n === 'string' ? g[n] : n;
    return [cx + (p[0] - 130) * k, top + (p[1] - minY) * k];
  };
};
const mk = (cx: number, top: number, k: number) => mkG(BANK9, GON9, cx, top, k);
const mk10 = (cx: number, top: number, k: number) => mkG(BANK10, GON10, cx, top, k);
/** 9-gon with bank point B at (bx, by). */
const mkB = (bx: number, by: number, k: number): Tf => (n) => {
  const p = typeof n === 'string' ? BANK9[n] : n;
  return [bx + (p[0] - 163.3) * k, by + (p[1] - 223.1) * k];
};

const ang = (V: Pt, P: Pt) => Math.atan2(P[1] - V[1], P[0] - V[0]);
const lerpP = (a: Pt, b: Pt, t: number): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const vis = (f: number, start: number, end?: number) => ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));
const pulse = (f: number, at_: number) => 1 + 0.25 * Math.max(0, 1 - Math.abs(f - at_ - 8) / 10);

// ---------- svg pieces ----------
const Seg: React.FC<{ a: Pt; b: Pt; color: string; w?: number; p?: number; o?: number; dash?: string }> = ({ a, b, color, w = 8, p = 1, o = 1, dash }) =>
  p <= 0.001 || o <= 0.001 ? null : (
    <line x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * p} y2={a[1] + (b[1] - a[1]) * p} stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash} opacity={o} />
  );

/** n tick marks across the middle of a segment ("these sides are equal"). */
const Ticks: React.FC<{ a: Pt; b: Pt; n?: number; color: string; o?: number; len?: number }> = ({ a, b, n = 1, color, o = 1, len = 26 }) => {
  if (o <= 0.001) return null;
  const m = lerpP(a, b, 0.5);
  const th = ang(a, b);
  const ux = Math.cos(th);
  const uy = Math.sin(th);
  return (
    <g opacity={o} stroke={color} strokeWidth={6} strokeLinecap="round">
      {Array.from({ length: n }, (_, i) => {
        const off = (i - (n - 1) / 2) * 15;
        const cx = m[0] + ux * off;
        const cy = m[1] + uy * off;
        return <line key={i} x1={cx - (uy * len) / 2} y1={cy + (ux * len) / 2} x2={cx + (uy * len) / 2} y2={cy - (ux * len) / 2} />;
      })}
    </g>
  );
};

/** Angle arc at V from ray VP to ray VQ (the smaller sweep), growing with p. */
const Ang: React.FC<{ V: Pt; P: Pt; Q: Pt; r: number; color: string; w?: number; p?: number; o?: number; dash?: string }> = ({ V, P, Q, r, color, w = 9, p = 1, o = 1, dash }) => {
  if (p <= 0.01 || o <= 0.001) return null;
  const a1 = ang(V, P);
  let d = ang(V, Q) - a1;
  while (d > Math.PI) d -= 2 * Math.PI;
  while (d <= -Math.PI) d += 2 * Math.PI;
  const a2 = a1 + d * p;
  const x1 = V[0] + r * Math.cos(a1);
  const y1 = V[1] + r * Math.sin(a1);
  const x2 = V[0] + r * Math.cos(a2);
  const y2 = V[1] + r * Math.sin(a2);
  return <path d={`M${x1} ${y1} A${r} ${r} 0 0 ${d > 0 ? 1 : 0} ${x2} ${y2}`} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash} opacity={o} />;
};

/** Label on the bisector of the angle at V between P and Q, or at V + off when another line crosses the bisector. */
const AngLab: React.FC<{ V: Pt; P: Pt; Q: Pt; r: number; off?: Pt; color: string; size?: number; o?: number; s?: number; children: React.ReactNode }> = ({ V, P, Q, r, off, color, size = 52, o = 1, s = 1, children }) => {
  if (o <= 0.001) return null;
  const a1 = ang(V, P);
  let d = ang(V, Q) - a1;
  while (d > Math.PI) d -= 2 * Math.PI;
  while (d <= -Math.PI) d += 2 * Math.PI;
  const m = a1 + d / 2;
  return (
    <Lab x={V[0] + (off ? off[0] : r * Math.cos(m))} y={V[1] + (off ? off[1] : r * Math.sin(m))} color={color} size={size} o={o} s={s}>
      {children}
    </Lab>
  );
};

const Lab: React.FC<{ x: number; y: number; color?: string; size?: number; anchor?: 'start' | 'middle' | 'end'; o?: number; s?: number; children: React.ReactNode }> = ({ x, y, color = INK, size = 52, anchor = 'middle', o = 1, s = 1, children }) =>
  o <= 0.001 ? null : (
    <text transform={`translate(${x} ${y}) scale(${s})`} fontSize={Math.max(48, size)} fontWeight={900} fill={color} textAnchor={anchor} dominantBaseline="central" opacity={o} fontFamily={FONT} stroke="#fff" strokeWidth={10} paintOrder="stroke" strokeLinejoin="round">
      {children}
    </text>
  );

/** Filled sector at V between rays VP and VQ (the smaller sweep). */
const Wedge: React.FC<{ V: Pt; P: Pt; Q: Pt; r: number; color: string; o?: number }> = ({ V, P, Q, r, color, o = 1 }) => {
  if (o <= 0.001) return null;
  const a1 = ang(V, P);
  let d = ang(V, Q) - a1;
  while (d > Math.PI) d -= 2 * Math.PI;
  while (d <= -Math.PI) d += 2 * Math.PI;
  const a2 = a1 + d;
  return <path d={`M${V[0]} ${V[1]} L${V[0] + r * Math.cos(a1)} ${V[1] + r * Math.sin(a1)} A${r} ${r} 0 0 ${d > 0 ? 1 : 0} ${V[0] + r * Math.cos(a2)} ${V[1] + r * Math.sin(a2)} Z`} fill={color} opacity={o * 0.4} />;
};

const Dot: React.FC<{ at: Pt; color: string; r?: number; o?: number }> = ({ at: p, color, r = 13, o = 1 }) => (o <= 0.001 ? null : <circle cx={p[0]} cy={p[1]} r={r} fill={color} stroke="#fff" strokeWidth={4} opacity={o} />);

/** Letters outside each corner (away from the middle of the polygon); P sits just above its point. */
const Letters: React.FC<{ t: Tf; names?: string[]; g?: G; P?: boolean | number; o?: number; size?: number; skip?: string; pAt?: Pt }> = ({ t, names = GON9, g = BANK9, P = true, o = 1, size = 48, skip = '', pAt }) => {
  const cx = names.reduce((s, n) => s + g[n][0], 0) / names.length;
  const cy = names.reduce((s, n) => s + g[n][1], 0) / names.length;
  return (
    <>
      {names.map((n) => {
        if (skip.includes(n)) return null;
        const p = t(n);
        const dx = g[n][0] - cx;
        const dy = g[n][1] - cy;
        const L = Math.hypot(dx, dy);
        return <Lab key={n} x={p[0] + (dx / L) * 50} y={p[1] + (dy / L) * 50} size={size} o={o}>{n}</Lab>;
      })}
      {P !== false && (() => {
        const p = pAt ?? t('P');
        return <Lab x={p[0]} y={p[1] - 46} size={size} o={typeof P === 'number' ? P : o}>P</Lab>;
      })()}
    </>
  );
};

const Gon: React.FC<{ t: Tf; names?: string[]; p?: number; o?: number; w?: number; fill?: boolean }> = ({ t, names = GON9, p = 1, o = 1, w = 8, fill = true }) => (
  <Poly pts={names.map((n) => t(n))} progress={p} color={INK} width={w} opacity={o} fill={fill ? '#cfd6e6' : undefined} fillOpacity={0.35} />
);
const TriABP: React.FC<{ t: Tf; p?: number; o?: number; w?: number }> = ({ t, p = 1, o = 1, w = 9 }) => (
  <Poly pts={[t('A'), t('B'), t('P')]} progress={p} color={GREEN} width={w} fill={GREEN} fillOpacity={0.2} opacity={o} />
);

// ---------- html pieces ----------
const Card: React.FC<{ x: number; y: number; w: number; start: number; end?: number; color?: string; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, w, start, end, color, style, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 30px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', border: color ? `6px solid ${color}` : undefined, ...fadeUp(f, start), opacity: vis(f, start, end), ...style }}>
      {children}
    </div>
  );
};
const Tag: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; children: React.ReactNode }> = ({ x, y, start, end, color = VIO, size = 48, children }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end);
  if (o <= 0.001) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: color, color: '#fff', borderRadius: 999, padding: '8px 30px', fontSize: Math.max(48, size), fontWeight: 800, whiteSpace: 'nowrap', opacity: o, transform: `translateY(${(1 - o) * 14}px)` }}>{children}</div>
  );
};
/** A KaTeX row; `box` frames it, `strike` (frame) draws a red line through it. */
const TexAt: React.FC<{ x: number; y: number; tex: string; start: number; end?: number; size?: number; color?: string; box?: string; strike?: number }> = ({ x, y, tex, start, end, size = 64, color = INK, box, strike }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end);
  if (o <= 0.001) return null;
  const sp = strike === undefined ? 0 : ease(f, strike, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: o, transform: `translateY(${(1 - o) * 16}px)`, ...(box ? { border: `6px solid ${box}`, borderRadius: 20, padding: '2px 22px', background: C.card } : {}) }}>
      <Tex tex={tex} size={Math.max(56, size)} color={color} />
      {sp > 0 && <div style={{ position: 'absolute', left: 0, top: '52%', height: 8, width: `${sp * 100}%`, background: RED, borderRadius: 4 }} />}
    </div>
  );
};
/** Several KaTeX parts on one baseline, each fading in at its own frame (a total shows only when it is said). */
const Eq: React.FC<{ x: number; y: number; parts: [string, number, string?][]; size?: number; color?: string; lastColor?: string; end?: number; box?: string }> = ({ x, y, parts, size = 64, color = INK, lastColor, end = INF, box }) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  const o = 1 - ease(f, end - 7, 7);
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', opacity: o, ...(box ? { border: `6px solid ${box}`, borderRadius: 20, padding: '2px 22px', background: C.card } : {}) }}>
      {parts.map(([t, s, pc], i) => {
        const e = ease(f, s, 8);
        const c = pc ?? (i === parts.length - 1 && lastColor ? lastColor : color);
        return (
          <span key={i} style={{ display: 'inline-block', opacity: e, transform: `translateY(${(1 - e) * 14}px)` }}>
            <Tex tex={t} size={Math.max(56, size)} color={c} />
          </span>
        );
      })}
    </div>
  );
};

/** Answer choices as chips; `lit` turns one green from frame `litAt`; `pulseAt(i)` gives each chip's own pulse frame. */
const VALUES = ['40', '45', '50', '55', '80'];
const ChipRow: React.FC<{ x: number; y: number; start?: number; size?: number; lit?: number; litAt?: number; pulseAt?: (i: number) => number }> = ({ x, y, start = 4, size = 48, lit, litAt = 0, pulseAt }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 14 }}>
      {VALUES.map((v, i) => {
        const on = lit === i ? ease(f, litAt, 10) : 0;
        const s = pulseAt ? pulse(f, pulseAt(i)) : 1;
        return (
          <div key={i} style={{ ...fadeUp(f, start + i * 3, 10), background: on > 0.5 ? OK : C.card, color: on > 0.5 ? '#fff' : INK, borderRadius: 18, padding: '10px 20px', fontSize: size, fontWeight: 800, whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.07)', transform: `${fadeUp(f, start + i * 3, 10).transform} scale(${s * (1 + 0.1 * on)})` }}>
            <span style={{ color: on > 0.5 ? '#fff' : C.muted, marginRight: 10 }}>{'ABCDE'[i]}</span>
            {v}
          </div>
        );
      })}
    </div>
  );
};

/** Round answer badge, placed after Confetti. */
const Badge: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = pop(f, start, fps);
  return (
    <>
      <Sequence from={start} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
      {s > 0 && (
        <div style={{ position: 'absolute', left: x - 110, top: y - 110, width: 220, height: 220, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 92, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>{value}</div>
      )}
    </>
  );
};

const Bg: React.FC<{ children: React.ReactNode }> = ({ children }) => <AbsoluteFill>{children}</AbsoluteFill>;

// ---------- the question card (question / asked / try1) ----------
const Q_X = 880;
const CHIP_Y = 470;
const FIG_Q = mk(440, 190, 2.95);
const QCard: React.FC<{ scene: Scene; marks?: boolean }> = ({ scene, marks = true }) => {
  const M_ = (on: () => number, c: React.ReactNode) => (marks ? <Mark on={on()}>{c}</Mark> : c);
  return (
    <Card x={Q_X} y={120} w={980} start={-12} style={{ fontSize: 48, fontWeight: 600, lineHeight: 1.3, padding: '22px 34px' }}>
      ABCDEFGHI is a {M_(() => wf(scene, 0, 'regular'), 'regular 9-sided polygon')}. Triangle ABP is {M_(() => wf(scene, 1, 'equilateral'), 'equilateral')}, and {M_(() => wf(scene, 1, 'p is inside'), 'P is inside')} the polygon. What is{' '}
      {M_(() => wf(scene, 2, 'angle'), 'angle BCP')}, in degrees?
    </Card>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = mk(960, 190, 3.0);
  const tri = wf(scene, 0, 'triangle');
  const cp = wf(scene, 0, 'inside');
  const crack = wf(scene, 0, 'crack');
  return (
    <Bg>
      <Stage>
        <Gon t={t} p={ease(f, 0, 40)} />
        <TriABP t={t} p={ease(f, tri, 22)} />
        <Seg a={t('C')} b={t('P')} color={VIO} w={9} p={ease(f, cp, 18)} />
        <Ang V={t('C')} P={t('B')} Q={t('P')} r={80} color={AMB} w={11} p={ease(f, crack, 16)} />
        <AngLab V={t('C')} P={t('B')} Q={t('P')} r={130} color={AMB} size={64} o={vis(f, crack + 4)} s={pulse(f, crack + 6)}>?</AngLab>
        <Letters t={t} o={ease(f, 10, 14)} P={ease(f, tri + 10, 12)} />
      </Stage>
    </Bg>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = FIG_Q;
  const w0 = wf(scene, 0, 'here\'s');
  const l1 = wf(scene, 1, 'equilateral');
  const l2 = wf(scene, 2, 'angle', 0, 4);
  return (
    <Bg>
      <QCard scene={scene} />
      <ChipRow x={Q_X} y={CHIP_Y} start={-24} pulseAt={(i) => [wf(scene, 2, 'forty'), wf(scene, 2, 'forty five'), wf(scene, 2, 'fifty'), wf(scene, 2, 'fifty five'), wf(scene, 2, 'eighty')][i]} />
      <Stage>
        <Gon t={t} p={ease(f, w0, 30)} />
        <TriABP t={t} p={ease(f, l1, 22)} />
        <Seg a={t('C')} b={t('P')} color={VIO} w={9} p={ease(f, l1 + 10, 16)} />
        <Ang V={t('C')} P={t('B')} Q={t('P')} r={70} color={AMB} w={11} p={ease(f, l2, 16)} />
        <AngLab V={t('C')} P={t('B')} Q={t('P')} r={118} color={AMB} size={60} o={vis(f, l2 + 4)}>?</AngLab>
        <Letters t={t} o={ease(f, w0, 14)} P={ease(f, l1 + 10, 12)} />
      </Stage>
    </Bg>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = FIG_Q;
  const sides = ['AB', 'BC', 'CD', 'DE', 'EF', 'FG', 'GH', 'HI', 'IA'];
  const prv = (n: string) => GON9[(GON9.indexOf(n) + 8) % 9];
  const nxt = (n: string) => GON9[(GON9.indexOf(n) + 1) % 9];
  const eq = wf(scene, 0, 'are equal');
  const corners = wf(scene, 0, 'nine corners');
  const tri = wf(scene, 1, 'equilateral');
  const abp = wf(scene, 1, 'a b');
  const flash = vis(f, abp, wf(scene, 1, 'we want'));
  const we = wf(scene, 1, 'we want');
  const atc = wf(scene, 1, 'at c');
  return (
    <Bg>
      <QCard scene={scene} marks={false} />
      <ChipRow x={Q_X} y={CHIP_Y} start={-24} />
      <Stage>
        <Gon t={t} />
        {sides.map((s, i) => (
          <Ticks key={s} a={t(s[0])} b={t(s[1])} color={INK} o={ease(f, eq + i * 4, 8)} />
        ))}
        {GON9.map((n, i) => (
          <Ang key={n} V={t(n)} P={t(prv(n))} Q={t(nxt(n))} r={44} color={AMB} w={9} p={ease(f, corners + i * 4, 10)} o={1 - ease(f, tri + 10, 10)} />
        ))}
        <TriABP t={t} p={ease(f, tri, 14)} />
        {[['A', 'B'], ['B', 'P'], ['P', 'A']].map(([p, q]) => (
          <Ticks key={p} a={t(p)} b={t(q)} n={3} color={GREEN} o={flash} />
        ))}
        <Seg a={t('C')} b={t('P')} color={VIO} w={9} p={ease(f, we, 14)} />
        <Ang V={t('C')} P={t('B')} Q={t('P')} r={70} color={AMB} w={11} p={ease(f, atc, 14)} />
        <AngLab V={t('C')} P={t('B')} Q={t('P')} r={118} color={AMB} size={60} o={vis(f, atc + 4)}>?</AngLab>
        <Letters t={t} P={ease(f, tri + 6, 10)} />
      </Stage>
      <Tag x={Q_X} y={590} start={wf(scene, 0, 'nine sides')} color={INK}>9 equal sides</Tag>
      <Tag x={Q_X + 390} y={590} start={corners} color={AMB}>9 equal corners</Tag>
      <TexAt x={Q_X} y={705} tex="AB = BP = PA" start={tri + 8} size={64} color={GREEN} />
    </Bg>
  );
};

// ---------- pause cards ----------
/** Heading on the left, countdown ring centred on (cx, cy). */
const PauseRow: React.FC<{ scene: Scene; cx: number; cy: number }> = ({ scene, cx, cy }) => (
  <>
    <div style={{ position: 'absolute', left: cx - 565, top: cy - 40, fontSize: 58, lineHeight: '80px', fontWeight: 900, whiteSpace: 'nowrap' }}>
      Pause &amp; try it<span style={{ color: C.primary }}>!</span>
    </div>
    <div style={{ position: 'absolute', inset: 0, transform: 'scale(0.68)', transformOrigin: `${cx}px ${cy}px` }}>
      <Countdown scene={scene} seconds={5} x={cx} y={cy + 30} tick={TICK} label={<></>} />
    </div>
  </>
);
const Try1: SceneComponent = ({ scene }) => {
  const t = FIG_Q;
  return (
    <Bg>
      <QCard scene={scene} marks={false} />
      <ChipRow x={Q_X} y={CHIP_Y} start={-24} />
      <Stage>
        <Gon t={t} />
        <TriABP t={t} />
        <Seg a={t('C')} b={t('P')} color={VIO} w={9} />
        <Ang V={t('C')} P={t('B')} Q={t('P')} r={70} color={AMB} w={11} />
        <AngLab V={t('C')} P={t('B')} Q={t('P')} r={118} color={AMB} size={60}>?</AngLab>
        <Letters t={t} />
      </Stage>
      <PauseRow scene={scene} cx={1560} cy={705} />
    </Bg>
  );
};

// ---------- Solution 1 shared figure (corner B at (790, 765)) ----------
const K1 = 3.2;
const T1 = mkB(790, 765, K1);
const RX = 1150; // the column of working

const Corner: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = T1;
  const V = GON9.map((n) => t(n));
  const [A, B, C] = V;
  const diag = V.slice(2, 8); // C..H
  const colors = ['rgba(12,194,129,0.24)', 'rgba(123,97,255,0.22)', 'rgba(245,159,10,0.26)'];
  const draw = wf(scene, 1, 'draw');
  const seven = wf(scene, 1, 'seven');
  const prv = (n: string) => GON9[(GON9.indexOf(n) + 8) % 9];
  const nxt = (n: string) => GON9[(GON9.indexOf(n) + 1) % 9];
  const ask = wf(scene, 0, 'each corner');
  const t140 = wf(scene, 3, 'one hundred forty');
  const fan = 1 - ease(f, wf(scene, 3, 'share'), 14); // the triangles leave before the corners light up
  return (
    <Bg>
      <Stage>
        {V.slice(1, 8).map((_, k) => (
          <path key={k} d={`M${A.join(' ')} L${V[k + 1].join(' ')} L${V[k + 2].join(' ')} Z`} fill={colors[k % 3]} opacity={ease(f, seven + k * 6, 10) * fan} />
        ))}
        <Gon t={t} fill={false} />
        {diag.map((p, i) => (
          <Seg key={i} a={A} b={p} color={INK} w={6} p={ease(f, draw + i * 8, 14)} o={fan} />
        ))}
        <Ang V={B} P={A} Q={C} r={70} color={AMB} w={12} p={ease(f, ask, 14)} o={1 - ease(f, draw - 10, 8)} />
        <AngLab V={B} P={A} Q={C} r={115} color={AMB} size={64} o={vis(f, ask + 4, draw - 10)}>?</AngLab>
        {GON9.map((n, i) => (
          <Ang key={n} V={t(n)} P={t(prv(n))} Q={t(nxt(n))} r={40} color={AMB} w={9} p={ease(f, wf(scene, 3, 'equal corners') + i * 4, 10)} o={n === 'B' ? 1 - ease(f, t140, 8) : 1} />
        ))}
        <Ang V={B} P={A} Q={C} r={70} color={AMB} w={12} o={ease(f, t140, 8)} />
        <AngLab V={B} P={A} Q={C} r={115} color={AMB} size={56} o={ease(f, t140, 10)}>140°</AngLab>
        <Letters t={t} P={false} />
      </Stage>
      <Eq x={RX} y={170} parts={[['9 - 2', wf(scene, 1, 'nine minus two')], ['= 7 \\text{ triangles}', seven]]} size={62} />
      <Eq x={RX} y={320} parts={[['7', wf(scene, 2, 'seven')], ['\\times\\;180^\\circ', wf(scene, 2, 'times')], ['= 1260^\\circ', wf(scene, 2, 'one thousand')]]} size={66} />
      <Eq x={RX} y={470} parts={[['1260^\\circ', wf(scene, 3, 'one thousand')], ['\\div\\;9', wf(scene, 3, 'divided')], ['= 140^\\circ', t140]]} size={66} lastColor={OK} />
    </Bg>
  );
};

const Split: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = T1;
  const [A, B, C, P] = ['A', 'B', 'C', 'P'].map((n) => t(n));
  const bp = wf(scene, 0, 'the line b p');
  const total = wf(scene, 0, 'one hundred forty');
  const two = wf(scene, 0, 'into two');
  const sixty = wf(scene, 1, 'sixty');
  const pbc = wf(scene, 2, 'angle p b c');
  const eighty = wf(scene, 2, 'eighty');
  const atC = wf(scene, 3, 'angle at c');
  const cq = atC;
  const swing = ease(f, wf(scene, 3, 'question asks'), 26);
  const a0: Pt = [B[0] + 75, B[1] + 8];
  const a1: Pt = [C[0] + 46, C[1] + 78];
  const tip = lerpP(a0, a1, swing);
  const fadeB = wf(scene, 3, 'angle', 0, 0, 1);
  return (
    <Bg>
      <Stage>
        <defs>
          <marker id="ah" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5" markerHeight="5" orient="auto">
            <path d="M0 0 L10 5 L0 10 Z" fill={INK} />
          </marker>
        </defs>
        <Gon t={t} />
        <TriABP t={t} o={ease(f, 0, 10)} />
        <Seg a={B} b={P} color={GREEN} w={9} p={ease(f, bp, 12)} />
        <Poly pts={[P, B, C]} color={VIO} width={0.01} fill={VIO} fillOpacity={0.14} progress={ease(f, pbc, 14)} />
        <Seg a={C} b={P} color={VIO} w={8} p={ease(f, pbc, 14)} />
        <Ang V={B} P={A} Q={C} r={52} color={AMB} w={12} p={ease(f, total, 10)} o={1 - ease(f, two, 10)} />
        <Ang V={B} P={A} Q={P} r={52} color={GREEN} w={12} o={ease(f, two, 10)} />
        <Ang V={B} P={P} Q={C} r={52} color={VIO} w={12} o={ease(f, two, 10)} />
        <AngLab V={B} P={A} Q={P} r={108} color={GREEN} size={48} o={vis(f, sixty)}>60°</AngLab>
        <AngLab V={B} P={P} Q={C} r={100} color={VIO} size={50} s={pulse(f, eighty)} o={vis(f, eighty, fadeB)}>80°</AngLab>
        <Ang V={C} P={B} Q={P} r={48} color={AMB} w={12} p={ease(f, atC, 14)} />
        <AngLab V={C} P={B} Q={P} r={108} color={AMB} size={60} o={vis(f, cq)} s={pulse(f, cq)}>?</AngLab>
        <path d={`M${a0[0]} ${a0[1]} Q${(a0[0] + a1[0]) / 2 + 70} ${(a0[1] + a1[1]) / 2 + 40} ${tip[0]} ${tip[1]}`} fill="none" stroke={INK} strokeWidth={8} strokeLinecap="round" strokeDasharray="14 14" markerEnd="url(#ah)" opacity={vis(f, wf(scene, 3, 'question asks'))} />
        <Letters t={t} />
      </Stage>
      <Eq x={RX} y={170} parts={[['\\angle ABC', wf(scene, 0, 'its')], ['= 140^\\circ', total]]} size={62} color={INK} />
      <Eq x={RX} y={270} parts={[['\\angle ABP', wf(scene, 1, 'a b p')], ['= 60^\\circ', sixty]]} size={62} color={GREEN} />
      <Eq x={RX} y={370} parts={[['140^\\circ - 60^\\circ', wf(scene, 2, 'one hundred forty')], ['= 80^\\circ', eighty]]} size={66} color={VIO} />
      <Tag x={RX} y={510} start={wf(scene, 3, 'angle at b')} color={VIO}>angle at B</Tag>
      <Tag x={RX} y={615} start={cq} color={AMB}>asked: angle at C</Tag>
    </Bg>
  );
};

const Iso: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = T1;
  const [A, B, C, P] = ['A', 'B', 'C', 'P'].map((n) => t(n));
  const l0 = wf(scene, 0, 'b p');
  const l1 = wf(scene, 1, 'a b');
  const l1c = wf(scene, 1, 'b c');
  const l1d = wf(scene, 1, 'so b p');
  const tri = wf(scene, 2, 'triangle');
  const base = wf(scene, 2, 'its angles');
  const atC = wf(scene, 2, 'at c');
  const sh = wf(scene, 3, 'one hundred eighty');
  const half = wf(scene, 3, 'take half');
  const reveal = wf(scene, 4, 'fifty', 0, 4);
  const rev = ease(f, reveal, 10);
  const end = lineEnd(scene, 4);
  return (
    <Bg>
      <Stage>
        <Poly pts={[P, B, C]} color={VIO} width={0.01} fill={VIO} fillOpacity={0.26} progress={ease(f, tri, 16)} />
        <Gon t={t} />
        <TriABP t={t} o={0.55} />
        <Seg a={C} b={P} color={VIO} w={9} />
        <Seg a={B} b={P} color={VIO} w={11} o={vis(f, l0)} />
        <Ticks a={A} b={B} color={GREEN} o={vis(f, l0 + 10)} />
        <Ticks a={B} b={P} color={GREEN} o={vis(f, l0 + 10)} />
        <Ticks a={B} b={C} color={GREEN} o={vis(f, l1c)} />
        <Seg a={B} b={C} color={VIO} w={11} o={vis(f, l1c)} />
        <Ang V={C} P={B} Q={P} r={48} color={AMB} w={12} p={ease(f, base, 14)} />
        <Ang V={P} P={B} Q={C} r={48} color={AMB} w={12} p={ease(f, base, 14)} />
        <AngLab V={C} P={B} Q={P} r={112} color={AMB} size={60} o={vis(f, atC, reveal)}>?</AngLab>
        <AngLab V={C} P={B} Q={P} r={112} color={OK} size={50} o={rev} s={pulse(f, reveal)}>50°</AngLab>
        <Letters t={t} />
      </Stage>
      <Eq x={RX} y={140} parts={[['BP', wf(scene, 0, 'so b p')], ['= AB', wf(scene, 0, 'equals', 0, 0, 0)]]} size={62} color={GREEN} />
      <Eq x={RX} y={235} parts={[['AB', l1], ['= BC', wf(scene, 1, 'equals')]]} size={62} color={GREEN} />
      <Eq x={RX} y={345} parts={[['BP = BC', l1d + 4]]} size={62} color={VIO} box={VIO} />
      <Eq x={RX} y={490} parts={[['180^\\circ', sh], ['-\\;80^\\circ', wf(scene, 3, 'minus')], ['= 100^\\circ', wf(scene, 3, 'that\'s')]]} size={64} />
      <Eq x={RX} y={595} parts={[['100^\\circ \\div 2', half], ['= ?', half + 8]]} size={64} end={reveal} />
      <Eq x={RX} y={595} parts={[['100^\\circ \\div 2', reveal], ['= 50^\\circ', reveal]]} size={64} lastColor={OK} />
      <ChipRow x={1090} y={760} start={reveal} lit={2} litAt={wf(scene, 4, 'choice', 0, 4)} />
      <Confetti x={1710} y={260} start={end} seed={7} />
      <Badge x={1710} y={260} value="50°" start={end} />
    </Bg>
  );
};

// ---------- Solution 2: the hidden circle ----------

const Circle: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  // zoom: once the three points are named, only corner B and the circle matter
  const gone = ease(f, scene.lines[1].from, 12); // the rest of the polygon fades first, so nothing slides under the pill
  const z = ease(f, scene.lines[1].from + 10, 32);
  const k = 2.6 + 1.5 * z;
  const t = mkB(800 - 180 * z, 640 - 170 * z, k);
  const R2 = 66.6 * k;
  const [A, B, C, P] = ['A', 'B', 'C', 'P'].map((n) => t(n));
  const fl = (s: number, e: number) => vis(f, s, e);
  const a = wf(scene, 0, 'a', 0, 0, 0);
  const p0 = wf(scene, 0, 'p');
  const c0 = wf(scene, 0, 'c');
  const side = wf(scene, 0, 'one side length');
  const circ = wf(scene, 1, 'circle');
  const ctr = wf(scene, 1, 'center at b');
  const rule = wf(scene, 2, 'circle rule');
  const short = wf(scene, 3, 'short arc');
  const cNot = wf(scene, 3, 'c isn\'t');
  const six = wf(scene, 4, 'sixty');
  const so = wf(scene, 4, 'so c sees');
  const thirty = wf(scene, 4, 'thirty');
  const O: Pt = [1275, 445];
  const rr = 110;
  const Pp: Pt = [O[0] - rr * Math.sin(1.0), O[1] + rr * Math.cos(1.0)];
  const Q: Pt = [O[0] + rr * Math.sin(1.0), O[1] + rr * Math.cos(1.0)];
  const R: Pt = [O[0], O[1] - rr];
  const cl = 2 * Math.PI * R2;
  const cp = ease(f, circ, 40);
  const rv = (s: number) => vis(f, s);
  return (
    <Bg>
      <Card x={1120} y={140} w={740} start={rule - 4} style={{ fontSize: 48, fontWeight: 700, padding: '20px 30px 0', height: 470 }}>
        Corner on the circle = half the center angle
      </Card>
      <Stage>
        <Gon t={t} o={0.9 * (1 - gone)} />
        <Seg a={A} b={B} color={INK} o={gone} />
        <Seg a={B} b={C} color={INK} o={gone} />
        <TriABP t={t} o={f < so ? 0.4 : 1} />
        <Seg a={C} b={P} color={VIO} w={8} o={f < so ? 0.5 : 1} />
        <circle cx={B[0]} cy={B[1]} r={R2} fill="none" stroke={VIO} strokeWidth={8} strokeDasharray={cl} strokeDashoffset={cl * (1 - cp)} transform={`rotate(-90 ${B[0]} ${B[1]})`} opacity={cp > 0 ? 1 : 0} />
        <Seg a={B} b={A} color={GREEN} w={10} o={fl(a, a + 40)} />
        <Seg a={B} b={P} color={GREEN} w={10} o={fl(p0, p0 + 40)} />
        <Seg a={B} b={C} color={GREEN} w={10} o={fl(c0, c0 + 40)} />
        <Ticks a={B} b={A} n={2} color={GREEN} o={fl(a + 4, circ)} />
        <Ticks a={B} b={P} n={2} color={GREEN} o={fl(p0 + 4, circ)} />
        <Ticks a={B} b={C} n={2} color={GREEN} o={fl(c0 + 4, circ)} />
        <Seg a={C} b={A} color={INK} w={7} p={ease(f, so, 14)} />
        <Dot at={B} color={VIO} r={16} o={vis(f, ctr)} />
        <Ang V={B} P={A} Q={P} r={R2} color={AMB} w={22} o={vis(f, short, six) * 0.9} />
        <Dot at={C} color={OK} r={17} o={vis(f, cNot - 20)} />
        <Dot at={A} color={AMB} r={15} o={vis(f, short)} />
        <Dot at={P} color={AMB} r={15} o={vis(f, short)} />
        <Ang V={B} P={A} Q={P} r={110} color={GREEN} w={12} p={ease(f, six, 14)} />
        <AngLab V={B} P={A} Q={P} r={100} off={[-137, -114]} color={GREEN} size={50} o={vis(f, six + 4)}>60°</AngLab>
        <Ang V={C} P={A} Q={P} r={95} color={AMB} w={12} p={ease(f, so + 6, 14)} />
        <AngLab V={C} P={A} Q={P} r={162} color={AMB} size={50} o={vis(f, thirty)}>30°</AngLab>
        <Letters t={t} skip="ABCDEFGHI" />
        <Letters t={t} skip="ABC" P={false} o={1 - gone} />
        <Lab x={B[0] + 17} y={B[1] + 47} size={48}>B</Lab>
        <Lab x={A[0] - 44} y={A[1] + 25} size={48}>A</Lab>
        <Lab x={C[0] + 50} y={C[1] - 8} size={48}>C</Lab>
        <g opacity={rv(rule + 40)}>
          <circle cx={O[0]} cy={O[1]} r={rr} fill="none" stroke={VIO} strokeWidth={5} />
          <line x1={O[0]} y1={O[1]} x2={Pp[0]} y2={Pp[1]} stroke={GREEN} strokeWidth={6} />
          <line x1={O[0]} y1={O[1]} x2={Q[0]} y2={Q[1]} stroke={GREEN} strokeWidth={6} />
          <line x1={R[0]} y1={R[1]} x2={Pp[0]} y2={Pp[1]} stroke={AMB} strokeWidth={6} />
          <line x1={R[0]} y1={R[1]} x2={Q[0]} y2={Q[1]} stroke={AMB} strokeWidth={6} />
          <circle cx={O[0]} cy={O[1]} r={9} fill={VIO} />
        </g>
        <Lab x={O[0] + rr + 40} y={O[1] - 65} size={48} color={AMB} anchor="start" o={rv(rule + 60)}>half</Lab>
        <Lab x={O[0] + rr + 40} y={O[1] + 20} size={48} color={GREEN} anchor="start" o={rv(rule + 60)}>big center angle</Lab>
      </Stage>
      <Tag x={1120} y={200} start={side} end={rule - 2} color={GREEN}>each: 1 side</Tag>
      <Tag x={1120} y={640} start={cNot} color={OK}>C is not on the short arc</Tag>
      <Eq x={1120} y={735} parts={[['60^\\circ', six], ['\\div\\;2', wf(scene, 4, 'half')], ['= 30^\\circ', thirty]]} size={64} lastColor={OK} />
    </Bg>
  );
};

const Add: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = T1;
  const [A, B, C, P] = ['A', 'B', 'C', 'P'].map((n) => t(n));
  const tr = wf(scene, 0, 'triangle');
  const top = wf(scene, 0, 'top angle');
  const hund = wf(scene, 0, 'one hundred forty');
  const d1 = wf(scene, 1, 'one hundred eighty');
  const forty = wf(scene, 1, 'is forty');
  const twenty = wf(scene, 1, 'twenty');
  const bca = wf(scene, 2, 'angle b c a');
  const acp = wf(scene, 2, 'a c p');
  const tw = wf(scene, 2, 'twenty');
  const fifty = wf(scene, 2, 'fifty');
  const tip = wf(scene, 3, 'when several');
  return (
    <Bg>
      <Stage>
        <Poly pts={[A, B, C]} color={INK} width={0.01} fill={GREEN} fillOpacity={0.2} progress={ease(f, tr, 14)} />
        <Gon t={t} o={0.9} />
        <Seg a={A} b={C} color={INK} w={9} p={ease(f, tr + 8, 16)} />
        <Seg a={C} b={P} color={VIO} w={8} p={ease(f, acp, 10)} o={0.9} />
        <Ticks a={B} b={A} n={2} color={GREEN} o={vis(f, wf(scene, 0, 'b a'))} />
        <Ticks a={B} b={C} n={2} color={GREEN} o={vis(f, wf(scene, 0, 'b c'))} />
        <Ang V={B} P={A} Q={C} r={70} color={AMB} w={12} p={ease(f, top, 14)} />
        <AngLab V={B} P={A} Q={C} r={115} off={[-55, -122]} color={AMB} size={56} o={vis(f, hund)}>140°</AngLab>
        <Wedge V={C} P={B} Q={A} r={66} color={GREEN} o={vis(f, bca)} />
        <Ang V={C} P={B} Q={A} r={66} color={GREEN} w={12} p={ease(f, bca, 12)} />
        <Wedge V={C} P={A} Q={P} r={66} color={AMB} o={vis(f, acp)} />
        <Ang V={C} P={A} Q={P} r={66} color={AMB} w={12} p={ease(f, acp, 14)} />
        <Letters t={t} P={vis(f, acp)} />
      </Stage>
      <Eq x={RX} y={170} parts={[['180^\\circ', d1], ['-\\;140^\\circ', wf(scene, 1, 'minus', 0, 0)], ['= 40^\\circ', forty]]} size={62} />
      <Eq x={RX} y={265} parts={[['40^\\circ \\div 2', wf(scene, 1, 'split'), GREEN], ['= 20^\\circ', twenty, GREEN]]} size={62} />
      <Eq x={RX} y={390} parts={[['20^\\circ', tw, GREEN], ['+\\;30^\\circ', wf(scene, 2, 'thirty'), AMB], ['= 50^\\circ', fifty, OK]]} size={66} />
      <div style={{ position: 'absolute', left: RX, top: 495, display: 'flex', alignItems: 'center', gap: 20, fontSize: 48, fontWeight: 800, color: OK, opacity: vis(f, wf(scene, 2, 'again')) }}>
        <svg width={52} height={52} viewBox="0 0 54 54">
          <circle cx={27} cy={27} r={27} fill={OK} />
          <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        same as Solution 1
      </div>
      <Card x={RX} y={590} w={720} start={tip} color={VIO} style={{ fontSize: 48, fontWeight: 800, lineHeight: 1.3 }}>
        Same distance from one point? Look for a circle!
      </Card>
    </Bg>
  );
};

// ---------- traps ----------
const TT = mk(790, 185, 3);
const TrapChip: React.FC<{ letter: string; value: string; start: number; end?: number; strike?: number }> = ({ letter, value, start, end, strike }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end);
  if (o <= 0.001) return null;
  const sp = strike === undefined ? 0 : ease(f, strike, 10);
  return (
    <div style={{ position: 'absolute', left: 130, top: 330, width: 260, boxSizing: 'border-box', textAlign: 'center', background: C.card, border: `8px solid ${RED}`, borderRadius: 28, padding: '10px 0', opacity: o, transform: `translateY(${(1 - o) * 16}px)` }}>
      <div style={{ fontSize: 48, fontWeight: 800, color: C.muted }}>Choice {letter}</div>
      <div style={{ fontSize: 104, fontWeight: 900, color: RED, lineHeight: 1.1 }}>{value}</div>
      {sp > 0 && <div style={{ position: 'absolute', left: 14, top: '62%', height: 10, width: `${sp * 232}px`, background: RED, borderRadius: 5, transform: 'rotate(-8deg)', transformOrigin: 'left center' }} />}
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = TT;
  const [A, B, C, P] = ['A', 'B', 'C', 'P'].map((n) => t(n));
  const L = (i: number) => scene.lines[i].from;
  const a40 = wf(scene, 1, 'forty');
  const b45 = wf(scene, 5, 'forty five');
  // a finished trap stays up until the next choice is named
  const E = (i: number) => i === 0 ? a40 - 18 : i === 4 ? b45 - 18 : (i + 1 < scene.lines.length ? scene.lines[i + 1].from : scene.frames);
  const bisDir = (-110 * Math.PI) / 180;
  const bis: Pt = [B[0] + 150 * Math.cos(bisDir), B[1] + 150 * Math.sin(bisDir)];
  const rt = 46;
  const u1: Pt = [Math.cos(ang(B, P)), Math.sin(ang(B, P))];
  const u2: Pt = [Math.cos(ang(B, C)), Math.sin(ang(B, C))];
  const sq = `M${B[0] + u1[0] * rt} ${B[1] + u1[1] * rt} L${B[0] + (u1[0] + u2[0]) * rt} ${B[1] + (u1[1] + u2[1]) * rt} L${B[0] + u2[0] * rt} ${B[1] + u2[1] * rt}`;
  const e80 = wf(scene, 0, 'eighty');
  const d55 = wf(scene, 3, 'fifty five');
  const rightAng = wf(scene, 5, 'right angle');
  const found = wf(scene, 5, 'eighty');
  const notNinety = wf(scene, 5, 'not');
  const sev1 = wf(scene, 3, 'seventy', 0, 0, 0);
  const sev2 = wf(scene, 3, 'seventy', 0, 0, 1);
  return (
    <Bg>
      <TrapChip letter="E" value="80" start={e80 - 8} end={E(0)} />
      <TrapChip letter="A" value="40" start={a40 - 8} end={E(2)} strike={wf(scene, 2, 'not the')} />
      <TrapChip letter="D" value="55" start={d55 - 8} end={E(4)} />
      <TrapChip letter="B" value="45" start={b45 - 8} strike={notNinety} />
      <Stage>
        <Gon t={t} o={0.9} />
        <TriABP t={t} o={0.45} w={8} />
        <Poly pts={[P, B, C]} color={VIO} width={0.01} fill={VIO} fillOpacity={0.18} progress={ease(f, L(1), 14)} />
        <Seg a={C} b={P} color={VIO} w={9} />
        {/* E: 80 at B, the wrong corner */}
        <Ang V={B} P={P} Q={C} r={52} color={RED} w={12} o={vis(f, e80 - 6, L(3))} />
        <AngLab V={B} P={P} Q={C} r={100} color={RED} size={50} o={vis(f, e80, L(3))}>80°</AngLab>
        {/* A, then the real share: two equal arcs at C and P */}
        {/* D: the false bisector of corner B */}
        <Seg a={B} b={bis} color={RED} w={9} dash="16 14" o={vis(f, wf(scene, 3, 'cut'), E(4))} />
        <Ang V={B} P={A} Q={bis} r={50} color={RED} w={10} o={vis(f, sev1 - 14, E(4))} />
        <Ang V={B} P={bis} Q={C} r={50} color={RED} w={10} o={vis(f, sev2 - 14, E(4))} />
        <AngLab V={B} P={A} Q={bis} r={105} off={[-91, -52]} color={RED} size={48} o={vis(f, sev1, E(4))}>70°</AngLab>
        <AngLab V={B} P={bis} Q={C} r={102} color={RED} size={48} o={vis(f, sev2, E(4))}>70°</AngLab>
        {/* B: a right angle at B that does not exist */}
        <path d={sq} fill="none" stroke={RED} strokeWidth={9} strokeLinejoin="round" opacity={vis(f, rightAng, found - 10)} />
        <Ang V={B} P={P} Q={C} r={52} color={VIO} w={12} o={vis(f, found)} />
        <AngLab V={B} P={P} Q={C} r={100} color={VIO} size={50} o={vis(f, found)}>80°</AngLab>
        <Letters t={t} />
      </Stage>
      <Eq x={1170} y={190} parts={[['\\angle PBC', wf(scene, 0, 'angle p b c')], ['= 80^\\circ', wf(scene, 0, 'angle p b c', 0, 40)]]} end={E(0)} size={64} color={RED} />
      <Tag x={1170} y={310} start={wf(scene, 0, 'in the picture')} end={E(0)} color={RED}>wrong corner</Tag>
      <TexAt x={1170} y={190} tex="80^\circ \div 2" start={wf(scene, 1, 'half')} end={E(1)} size={64} color={RED} />
      <TexAt x={1170} y={190} tex="80^\circ \div 2" start={L(2)} end={E(2)} size={64} color={RED} strike={L(2) + 14} />
      <TexAt x={1170} y={415} tex="180^\circ - 80^\circ" start={wf(scene, 2, 'one hundred eighty')} end={E(2)} size={64} color={GREEN} box={GREEN} />
      <Tag x={1170} y={310} start={wf(scene, 2, 'what\'s left')} end={E(2)} color={GREEN}>what is left</Tag>
      <Eq x={1170} y={190} parts={[['180^\\circ - 70^\\circ', wf(scene, 4, 'that leaves')], ['= 110^\\circ', wf(scene, 4, 'one hundred ten')]]} end={E(4)} size={60} color={RED} />
      <Eq x={1170} y={310} parts={[['110^\\circ \\div 2', wf(scene, 4, 'half of that')], ['= 55^\\circ', wf(scene, 4, 'fifty five')]]} end={E(4)} size={60} color={RED} />
      <Eq x={1170} y={190} parts={[['180^\\circ - 45^\\circ - 45^\\circ', wf(scene, 5, 'would need')], ['= 90^\\circ', rightAng]]} size={58} color={RED} />
      <Tag x={1170} y={310} start={rightAng} color={RED}>needs a right angle</Tag>
      <TexAt x={1170} y={430} tex="\text{real: } 80^\circ" start={found} size={64} color={VIO} />
    </Bg>
  );
};

// ---------- variant: a 10-gon ----------
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = mk10(1450, 190, 2.6);
  const tri = wf(scene, 1, 'equilateral');
  const q = wf(scene, 1, 'what is');
  return (
    <Bg>
      <VCard />
      <Stage>
        <Gon t={t} names={GON10} p={ease(f, wf(scene, 0, 'a b c d'), 30)} />
        <TriABP t={t} p={ease(f, tri, 20)} />
        <Seg a={t('C')} b={t('P')} color={VIO} w={9} p={ease(f, tri + 12, 16)} />
        <Ang V={t('C')} P={t('B')} Q={t('P')} r={70} color={AMB} w={12} p={ease(f, q, 14)} />
        <AngLab V={t('C')} P={t('B')} Q={t('P')} r={118} color={AMB} size={64} o={vis(f, q + 4)}>?</AngLab>
        <Letters t={t} names={GON10} g={BANK10} P={ease(f, tri + 10, 12)} o={ease(f, wf(scene, 0, 'a b c d'), 14)} />
      </Stage>
    </Bg>
  );
};
const VCard: React.FC = () => (
  <Card x={80} y={160} w={960} start={0} style={{ fontSize: 52, fontWeight: 600, lineHeight: 1.32, padding: '26px 38px' }}>
    ABCDEFGHIJ is a regular 10-sided polygon. Triangle ABP is equilateral, with P inside the polygon. What is angle BCP, in degrees?
  </Card>
);

const Try2: SceneComponent = ({ scene }) => {
  const t = mk10(1450, 190, 2.6);
  return (
    <Bg>
      <VCard />
      <Stage>
        <Gon t={t} names={GON10} />
        <TriABP t={t} />
        <Seg a={t('C')} b={t('P')} color={VIO} w={9} />
        <Ang V={t('C')} P={t('B')} Q={t('P')} r={70} color={AMB} w={12} />
        <AngLab V={t('C')} P={t('B')} Q={t('P')} r={118} color={AMB} size={64}>?</AngLab>
        <Letters t={t} names={GON10} g={BANK10} />
      </Stage>
      <PauseRow scene={scene} cx={690} cy={690} />
    </Bg>
  );
};

const VAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = mk10(660, 170, 2.9);
  const V = GON10.map((n) => t(n));
  const [A, B, C] = [V[0], V[1], V[2]];
  const P = t('P');
  const prv = (n: string) => GON10[(GON10.indexOf(n) + 9) % 10];
  const nxt = (n: string) => GON10[(GON10.indexOf(n) + 1) % 10];
  const ten = wf(scene, 0, 'ten corners');
  const d144 = wf(scene, 0, 'one hundred forty four');
  const sixty = wf(scene, 1, 'sixty');
  const e84 = wf(scene, 1, 'eighty four');
  const share = wf(scene, 2, 'equal angles');
  const ninetysix = wf(scene, 2, 'ninety six');
  const half = wf(scene, 2, 'take half');
  const reveal = wf(scene, 3, 'forty eight', 0, 4);
  const rev = ease(f, reveal, 10);
  const end = lineEnd(scene, 3);
  return (
    <Bg>
      <Stage>
        <Poly pts={[P, B, C]} color={VIO} width={0.01} fill={VIO} fillOpacity={0.24} progress={ease(f, share, 14)} />
        <Gon t={t} names={GON10} />
        <TriABP t={t} o={0.6 * ease(f, sixty, 14)} />
        <Seg a={C} b={P} color={VIO} w={9} o={ease(f, sixty, 14)} />
        {GON10.map((n, i) => (
          <Ang key={n} V={t(n)} P={t(prv(n))} Q={t(nxt(n))} r={38} color={AMB} w={9} p={ease(f, ten + i * 4, 10)} o={n === 'B' ? 0 : 1 - ease(f, sixty, 10)} />
        ))}
        <Ang V={B} P={A} Q={C} r={70} color={AMB} w={11} o={vis(f, ten + 36, sixty - 8)} />
        <AngLab V={B} P={A} Q={C} r={118} color={AMB} size={50} o={vis(f, d144, sixty - 8)}>144°</AngLab>
        <Ang V={B} P={A} Q={P} r={48} color={GREEN} w={11} o={vis(f, sixty)} />
        <AngLab V={B} P={A} Q={P} r={100} color={GREEN} size={48} o={vis(f, sixty, share)}>60°</AngLab>
        <Ang V={B} P={P} Q={C} r={48} color={VIO} w={11} o={vis(f, e84)} />
        <AngLab V={B} P={P} Q={C} r={94} color={VIO} size={48} o={vis(f, e84, share)}>84°</AngLab>
        <Ticks a={B} b={P} color={GREEN} o={vis(f, share)} />
        <Ticks a={B} b={C} color={GREEN} o={vis(f, share)} />
        <Ang V={C} P={B} Q={P} r={48} color={AMB} w={12} p={ease(f, share + 6, 14)} />
        <Ang V={P} P={B} Q={C} r={48} color={AMB} w={12} p={ease(f, share + 6, 14)} />
        <AngLab V={C} P={B} Q={P} r={116} color={AMB} size={60} o={vis(f, share + 10, reveal)}>?</AngLab>
        <AngLab V={C} P={B} Q={P} r={121} color={OK} size={48} o={rev} s={pulse(f, reveal)}>48°</AngLab>
        <Letters t={t} names={GON10} g={BANK10} P={ease(f, sixty, 12)} />
      </Stage>
      <Eq x={1090} y={140} parts={[['10 - 2', 0], ['= 8 \\text{ triangles}', wf(scene, 0, 'eight')]]} size={60} />
      <Eq x={1090} y={235} parts={[['8', wf(scene, 0, 'eight')], ['\\times\\;180^\\circ', wf(scene, 0, 'hold')], ['= 1440^\\circ', wf(scene, 0, 'one thousand')]]} size={64} />
      <Eq x={1090} y={330} parts={[['1440^\\circ', ten], ['\\div\\;10', ten + 8], ['= 144^\\circ', d144]]} size={64} />
      <Eq x={1090} y={440} parts={[['144^\\circ - 60^\\circ', sixty], ['= 84^\\circ', e84]]} size={64} />
      <Eq x={1090} y={535} parts={[['180^\\circ - 84^\\circ', wf(scene, 2, 'one hundred eighty')], ['= 96^\\circ', ninetysix]]} size={64} />
      <Eq x={1090} y={630} parts={[['96^\\circ \\div 2', half], ['= ?', half + 8]]} size={64} end={reveal} />
      <Eq x={1090} y={630} parts={[['96^\\circ \\div 2', reveal], ['= 48^\\circ', reveal]]} size={64} lastColor={OK} />
      <Confetti x={1760} y={750} start={end} seed={11} />
      <Badge x={1760} y={750} value="48°" start={end} />
    </Bg>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = mk(450, 170, 2.4);
  const A = t('A');
  const B = t('B');
  const C = t('C');
  const Po: Pt = [t('P')[0], 2 * A[1] - t('P')[1]]; // triangle ABP flipped below AB
  const flip = ease(f, wf(scene, 2, 'triangle'), 24);
  const Pm = lerpP(t('P'), Po, flip);
  const two = wf(scene, 1, 'two equal');
  const go = wf(scene, 2, 'triangle'); // the flip starts
  return (
    <Bg>
      <Stage>
        <Gon t={t} />
        <Poly pts={[A, B, Pm]} color={GREEN} width={9} fill={GREEN} fillOpacity={0.2} />
        <Seg a={C} b={Pm} color={VIO} w={8} o={vis(f, 8)} />
        <Ticks a={B} b={t('P')} n={2} color={VIO} o={vis(f, two, go - 12)} />
        <Ticks a={B} b={C} n={2} color={VIO} o={vis(f, two, go - 12)} />
        <Wedge V={C} P={B} Q={Pm} r={100} color={AMB} o={vis(f, wf(scene, 2, 'angle'))} />
        <Ang V={C} P={B} Q={Pm} r={100} color={AMB} w={9} o={vis(f, wf(scene, 2, 'angle'))} />
        <Letters t={t} P={false} skip="B" />
        {/* CP sweeps past the outside of B, so its letter moves inside */}
        <Lab x={B[0] + 17} y={B[1] + 47} size={48} o={1 - ease(f, go - 12, 10)}>B</Lab>
        <Lab x={B[0] - 14} y={B[1] - 40} size={48} o={vis(f, go + 26)}>B</Lab>
        <Lab x={Pm[0] + 4} y={Pm[1] + (flip > 0.5 ? 46 : -46)} size={48}>P</Lab>
      </Stage>
      <Card x={960} y={150} w={880} start={wf(scene, 0, 'takes')} end={scene.lines[1].from} color={GREEN} style={{ fontSize: 52, fontWeight: 800, lineHeight: 1.3 }}>
        Triangle inside: take 60° out of the polygon's corner
        <div style={{ marginTop: 14 }}>
          <Tex tex="\text{corner} - 60^\circ" size={62} color={GREEN} />
        </div>
      </Card>
      <Card x={960} y={150} w={880} start={wf(scene, 1, 'the base')} end={scene.lines[2].from} color={VIO} style={{ fontSize: 52, fontWeight: 800, lineHeight: 1.3 }}>
        Two equal sides: the base angles share what's left of 180° after the top angle
      </Card>
      <Card x={960} y={150} w={880} start={wf(scene, 2, 'outside')} color={GREEN} style={{ fontSize: 52, fontWeight: 800, lineHeight: 1.3 }}>
        Flip the triangle outside. What happens to angle C?
      </Card>
      <SignOff start={wf(scene, 2, 'see you')} text="See you soon!" />
    </Bg>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-corner': Corner,
  'sol1-split': Split,
  'sol1-iso': Iso,
  'sol2-circle': Circle,
  'sol2-add': Add,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null);

// ---------- thumbnail: "Crack Corner C" with the red "?" arc at C ----------
export const Thumb: React.FC = () => {
  const t = mk(350, 78, 2.55);
  const [B, C, P] = ['B', 'C', 'P'].map((n) => t(n));
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Crack', 'corner', <span key="h" style={{ color: RED }}>C</span>]}>
      <svg viewBox="0 0 700 640" style={{ width: '100%', height: '100%' }}>
        <Gon t={t} w={10} />
        <TriABP t={t} w={11} />
        <Seg a={C} b={P} color={VIO} w={12} />
        <Ang V={C} P={B} Q={P} r={62} color={RED} w={15} />
        <AngLab V={C} P={B} Q={P} r={112} color={RED} size={72}>?</AngLab>
        <Letters t={t} size={50} />
      </svg>
    </ThumbFrame>
  );
};
