import { Audio, AbsoluteFill, Sequence, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type Scene, type SceneComponent, type Timeline, Explainer, at } from '../../lib/Explainer';
import { Poly, Stage, type Pt } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Confetti, Mark } from '../../lib/ui';
import WORDS from './words.json';

export const SLUG = '2026-12-24-octagon-ad-be-cross';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`);
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const GREEN = C.primary; // the matching angles BAD and CBE
const VIO = C.violet; // shape ABCD
const TEAL = '#12a4b8'; // shape BCDE
const AMB = C.amber; // angle AXB
const RED = C.red;
const OK = C.green;
const BLUE = C.blue;
const INK = C.ink;
const FONT = 'Nunito, sans-serif';
const SOFT_V = 'rgba(123, 97, 255, 0.2)';
const SOFT_T = 'rgba(18, 164, 184, 0.22)';
const SOFT_A = 'rgba(245, 159, 10, 0.25)';
const SOFT_B = 'rgba(60, 131, 246, 0.2)';
const ROW_X = 960;
const T = String.raw;
const G_ = T`\textcolor{#0cc281}{\blacksquare}`;
const X_ = T`\textcolor{#ef4343}{\cancel{${G_}}}`;

// ---------- word timing (words.json) ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
const toks = (p: string) => p.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
/** Scene-relative frame of a spoken phrase in line i; throws when it is not there. */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const t = toks(phrase);
  let seen = 0;
  for (let k = 0; k + t.length <= ws.length; k++) {
    if (t.every((w, j) => ws[k + j][0] === w)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frames of single words in order (the words between are skipped). */
const sq = (s: Scene, i: number, words: string) => {
  const ws = WS(s, i);
  let cur = 0;
  return words.split(' ').map((w) => {
    let k = cur;
    while (k < ws.length && ws[k][0] !== w) k++;
    if (k >= ws.length) throw new Error(`word "${w}" not found in line ${i} of ${s.id}`);
    cur = k + 1;
    return s.lines[i].from + ws[k][1];
  });
};

const vis = (f: number, start: number, end?: number) => ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));
const pulse = (f: number, t: number) => 1 + 0.25 * Math.max(0, 1 - Math.abs(f - t - 8) / 10);
const ang = (V: Pt, P: Pt) => Math.atan2(P[1] - V[1], P[0] - V[0]);
const lerpP = (a: Pt, b: Pt, t: number): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

// ---------- svg pieces ----------
const Seg: React.FC<{ a: Pt; b: Pt; color: string; w?: number; p?: number; o?: number; dash?: string }> = ({ a, b, color, w = 8, p = 1, o = 1, dash }) =>
  p <= 0.001 || o <= 0.001 ? null : (
    <line x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * p} y2={a[1] + (b[1] - a[1]) * p} stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash} opacity={o} />
  );

const sweep = (V: Pt, P: Pt, Q: Pt) => {
  let d = ang(V, Q) - ang(V, P);
  while (d > Math.PI) d -= 2 * Math.PI;
  while (d <= -Math.PI) d += 2 * Math.PI;
  return d;
};
/** Angle arc at V from ray VP to ray VQ (the smaller sweep), growing with p. */
const Arc: React.FC<{ V: Pt; P: Pt; Q: Pt; r: number; color: string; w?: number; p?: number; o?: number; dash?: string }> = ({ V, P, Q, r, color, w = 10, p = 1, o = 1, dash }) => {
  if (p <= 0.01 || o <= 0.001) return null;
  const a1 = ang(V, P);
  const d = sweep(V, P, Q);
  const a2 = a1 + d * p;
  return <path d={`M${V[0] + r * Math.cos(a1)} ${V[1] + r * Math.sin(a1)} A${r} ${r} 0 0 ${d > 0 ? 1 : 0} ${V[0] + r * Math.cos(a2)} ${V[1] + r * Math.sin(a2)}`} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash} opacity={o} />;
};
const bis = (V: Pt, P: Pt, Q: Pt, r: number): Pt => {
  const m = ang(V, P) + sweep(V, P, Q) / 2;
  return [V[0] + r * Math.cos(m), V[1] + r * Math.sin(m)];
};

const Lab: React.FC<{ x: number; y: number; color?: string; size?: number; o?: number; s?: number; children: React.ReactNode }> = ({ x, y, color = INK, size = 52, o = 1, s = 1, children }) =>
  o <= 0.001 ? null : (
    <text transform={`translate(${x} ${y}) scale(${s})`} fontSize={size} fontWeight={900} fill={color} textAnchor="middle" dominantBaseline="central" opacity={o} fontFamily={FONT} stroke="#fff" strokeWidth={10} paintOrder="stroke" strokeLinejoin="round">
      {children}
    </text>
  );
const Dot: React.FC<{ at: Pt; color: string; r?: number; o?: number }> = ({ at: p, color, r = 13, o = 1 }) => (o <= 0.001 ? null : <circle cx={p[0]} cy={p[1]} r={r} fill={color} stroke="#fff" strokeWidth={4} opacity={o} />);
const Tick: React.FC<{ a: Pt; b: Pt; color: string; o?: number }> = ({ a, b, color, o = 1 }) => {
  if (o <= 0.001) return null;
  const m = lerpP(a, b, 0.5);
  const th = ang(a, b);
  return <line x1={m[0] - (Math.sin(th) * 26) / 2} y1={m[1] + (Math.cos(th) * 26) / 2} x2={m[0] + (Math.sin(th) * 26) / 2} y2={m[1] - (Math.cos(th) * 26) / 2} stroke={color} strokeWidth={6} strokeLinecap="round" opacity={o} />;
};
/** Small square at V between rays VP and VQ (a right angle). */
const Square: React.FC<{ V: Pt; P: Pt; Q: Pt; s?: number; color: string; o?: number }> = ({ V, P, Q, s = 40, color, o = 1 }) => {
  if (o <= 0.001) return null;
  const u: Pt = [Math.cos(ang(V, P)), Math.sin(ang(V, P))];
  const v: Pt = [Math.cos(ang(V, Q)), Math.sin(ang(V, Q))];
  const pts: Pt[] = [V, [V[0] + u[0] * s, V[1] + u[1] * s], [V[0] + (u[0] + v[0]) * s, V[1] + (u[1] + v[1]) * s], [V[0] + v[0] * s, V[1] + v[1] * s]];
  return <path d={`M${pts.map((p) => p.join(' ')).join(' L')} Z`} fill="none" stroke={color} strokeWidth={6} opacity={o} />;
};

// ---------- html pieces ----------
const Card: React.FC<{ x: number; y: number; w: number; start: number; end?: number; color?: string; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, w, start, end, color, style, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 30px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', border: color ? `6px solid ${color}` : undefined, ...fadeUp(f, start), opacity: vis(f, start, end), ...style }}>
      {children}
    </div>
  );
};
const Tag: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; children: React.ReactNode }> = ({ x, y, start, end, color = VIO, children }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end);
  return <div style={{ position: 'absolute', left: x, top: y, background: color, color: '#fff', borderRadius: 999, padding: '8px 30px', fontSize: 52, fontWeight: 800, whiteSpace: 'nowrap', opacity: o, transform: `translateY(${(1 - o) * 14}px)` }}>{children}</div>;
};
const Txt: React.FC<{ x: number; y: number; start: number; end?: number; w?: number; size?: number; color?: string; children: React.ReactNode }> = ({ x, y, start, end, w = 880, size = 56, color = INK, children }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end);
  return <div style={{ position: 'absolute', left: x, top: y, width: w, fontSize: size, fontWeight: 800, color, lineHeight: 1.25, opacity: o, transform: `translateY(${(1 - o) * 16}px)` }}>{children}</div>;
};
/** One equation on a row; each part (KaTeX) fades in at its own frame, so a result shows only when it is said. */
const Eq: React.FC<{ x?: number; y: number; parts: [string, number][]; size?: number; color?: string; lastColor?: string; end?: number }> = ({ x = ROW_X, y, parts, size = 62, color = INK, lastColor, end }) => {
  const f = useCurrentFrame();
  const o = end === undefined ? 1 : 1 - ease(f, end, 10);
  if (f < parts[0][1] || o <= 0.001) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 16, alignItems: 'center', opacity: o }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)` }}>
          <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} />
        </span>
      ))}
    </div>
  );
};
/** Round answer badge (plays the chime), placed after Confetti. */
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
        <div style={{ position: 'absolute', left: x - 110, top: y - 110, width: 220, height: 220, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 80, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>{value}</div>
      )}
    </>
  );
};
const Count: React.FC<{ x: number; y: number; t0: number; dt: number; max: number; color: string; start: number; end?: number }> = ({ x, y, t0, dt, max, color, start, end }) => {
  const f = useCurrentFrame();
  const n = Math.min(max, Math.max(0, Math.floor((f - t0) / dt) + 1));
  const o = vis(f, start, end);
  if (o <= 0.01 || n <= 0) return null;
  return <div style={{ position: 'absolute', left: x - 70, top: y - 70, width: 140, height: 140, borderRadius: '50%', background: color, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 84, fontWeight: 900, opacity: o }}>{n}</div>;
};
const Strike: React.FC<{ p: number; children: React.ReactNode }> = ({ p, children }) => (
  <div style={{ position: 'relative', display: 'inline-block' }}>
    {children}
    <div style={{ position: 'absolute', left: -10, right: -10, top: '50%', height: 8, marginTop: -4, background: RED, borderRadius: 4, transformOrigin: 'left', transform: `scaleX(${p})` }} />
  </div>
);
const Bg: React.FC<{ children: React.ReactNode }> = ({ children }) => <AbsoluteFill>{children}</AbsoluteFill>;

// ---------- geometry: regular n-gon, AB the bottom side, letters counterclockwise ----------
type Fig = { n: number; cx: number; cy: number; R: number };
const mk = (n: number, cx: number, cy: number, R: number): Fig => ({ n, cx, cy, R });
const vk = (g: Fig, k: number, s = 1): Pt => {
  const th = ((90 + 180 / g.n - (360 / g.n) * k) * Math.PI) / 180;
  return [g.cx + g.R * s * Math.cos(th), g.cy + g.R * s * Math.sin(th)];
};
const NM = 'ABCDEFGHIJ';
const vp = (g: Fig, ch: string, s = 1) => vk(g, NM.indexOf(ch), s);
const meet = (a: Pt, b: Pt, c: Pt, d: Pt): Pt => {
  const den = (a[0] - b[0]) * (c[1] - d[1]) - (a[1] - b[1]) * (c[0] - d[0]);
  const t = ((a[0] - c[0]) * (c[1] - d[1]) - (a[1] - c[1]) * (c[0] - d[0])) / den;
  return [a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1])];
};
const pX = (g: Fig) => meet(vp(g, 'A'), vp(g, 'D'), vp(g, 'B'), vp(g, 'E'));
const F8 = mk(8, 470, 480, 300);
const F9 = mk(9, 470, 500, 275);
const F10 = mk(10, 470, 500, 275);

/** Where the label "X" sits: in the wedge between the rays XD and XB, off every line. */
const xLabel = (g: Fig): Pt => bis(pX(g), vp(g, 'D'), vp(g, 'B'), 54 * (g.R / 300));

const Letters: React.FC<{ g: Fig; o?: number; size?: number; only?: string; pulseAt?: (k: number) => number }> = ({ g, o = 1, size = 50, only, pulseAt }) => {
  const f = useCurrentFrame();
  return (
    <>
      {range(g.n).map((k) => {
        if (only && !only.includes(NM[k])) return null;
        const p = vk(g, k, 1 + 52 / g.R);
        return <Lab key={k} x={p[0]} y={p[1]} size={size} o={o} s={pulseAt ? pulse(f, pulseAt(k)) : 1}>{NM[k]}</Lab>;
      })}
    </>
  );
};

/** The polygon, AD and BE, point X; children draw between the figure and its letters. */
const Base: React.FC<{ g?: Fig; p?: number; ad?: number; be?: number; x?: number; letters?: number; xr?: number; pulseAt?: (k: number) => number; children?: React.ReactNode }> = ({ g = F8, p = 1, ad = 1, be = 1, x = 0, letters = 1, xr = 13, pulseAt, children }) => {
  const X = pX(g);
  const L = xLabel(g);
  return (
    <>
      <Poly pts={range(g.n).map((k) => vk(g, k))} progress={p} color={INK} width={8} fill="#cfd6e6" fillOpacity={0.35} />
      <Seg a={vp(g, 'A')} b={vp(g, 'D')} color={INK} w={7} p={ad} />
      <Seg a={vp(g, 'B')} b={vp(g, 'E')} color={INK} w={7} p={be} />
      {children}
      <Dot at={X} color={AMB} r={xr} o={x} />
      <Lab x={L[0]} y={L[1]} color={AMB} size={52} o={x}>X</Lab>
      <Letters g={g} o={letters * Math.min(1, p * 3)} pulseAt={pulseAt} />
    </>
  );
};

/** Amber arc of angle AXB at X, with a label ("?" or "x°" or "45°"). */
const XArc: React.FC<{ g?: Fig; p?: number; o?: number; label?: string; lo?: number; ls?: number; color?: string; size?: number }> = ({ g = F8, p = 1, o = 1, label, lo, ls = 1, color = AMB, size }) => {
  const X = pX(g), A = vp(g, 'A'), B = vp(g, 'B');
  const k = g.R / 300;
  return (
    <>
      <Arc V={X} P={A} Q={B} r={64 * k} color={color} w={12} p={p} o={o} />
      {label && (() => { const q = bis(X, A, B, 137 * k); return <Lab x={q[0]} y={q[1]} color={color} size={size ?? (label === '?' ? 70 : 50)} o={lo ?? o} s={ls}>{label}</Lab>; })()}
    </>
  );
};
const Ghost: React.FC<{ g: Fig; rot: number; color: string; fill: string; o?: number }> = ({ g, rot, color, fill, o = 1 }) =>
  o <= 0.001 ? null : (
    <g transform={`rotate(${rot} ${g.cx} ${g.cy})`}>
      <Poly pts={['A', 'B', 'C', 'D'].map((c) => vp(g, c))} color={color} width={10} fill={fill} fillOpacity={1} opacity={o} />
    </g>
  );

// ---------- the question card ----------
const VALUES = ['30°', '45°', '60°', '90°', '135°'];
const ChipRow: React.FC<{ x: number; y: number; start?: number; lit?: number; litAt?: number; pulseAt?: (i: number) => number }> = ({ x, y, start = 4, lit, litAt = 0, pulseAt }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 10 }}>
      {VALUES.map((v, i) => {
        const on = lit === i ? ease(f, litAt, 10) : 0;
        const s = pulseAt ? pulse(f, pulseAt(i)) : 1;
        const fu = fadeUp(f, start + i * 3, 10);
        return (
          <div key={i} style={{ ...fu, background: on > 0.5 ? OK : C.card, color: on > 0.5 ? '#fff' : INK, borderRadius: 18, padding: '8px 12px', fontSize: 48, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', transform: `${fu.transform} scale(${s * (1 + 0.1 * on)})` }}>
            <span style={{ color: on > 0.5 ? '#fff' : C.muted, marginRight: 8 }}>{'ABCDE'[i]}</span>
            {v}
          </div>
        );
      })}
    </div>
  );
};
const Q_X = 940;
const CHIPS_Y = 400;
const QCard: React.FC<{ scene?: Scene; marks?: boolean }> = ({ scene, marks = false }) => {
  const m = (on: number, c: React.ReactNode) => (marks ? <Mark on={on}>{c}</Mark> : c);
  const s = scene as Scene;
  return (
    <Card x={Q_X} y={125} w={940} start={0} style={{ fontSize: 48, fontWeight: 600, lineHeight: 1.3, padding: '18px 22px 22px' }}>
      ABCDEFGH is a {m(marks ? wf(s, 0, 'regular octagon') : 0, 'regular octagon')}. Diagonals {m(marks ? wf(s, 1, 'a d') : 0, 'AD and BE')} cross at X, and {m(marks ? wf(s, 2, 'angle') : 0, 'angle AXB')} is {'x°'}. What is the value of {m(marks ? wf(s, 2, 'what') : 0, 'x')}?
    </Card>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = mk(8, 960, 470, 300);
  const tD = wf(scene, 0, 'two crossing');
  const tQ = wf(scene, 0, 'mystery');
  return (
    <Bg>
      <Stage>
        <Base g={g} p={ease(f, 0, 30)} ad={ease(f, tD, 14)} be={ease(f, tD + 10, 14)} x={vis(f, tD + 24)}>
          <XArc g={g} p={ease(f, tQ, 12)} o={vis(f, tQ)} label="?" />
        </Base>
      </Stage>
    </Bg>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = F8;
  const [a, b, c, d, e, ff, gg, h] = sq(scene, 0, 'a b c d e f g h');
  const lets = [a, b, c, d, e, ff, gg, h];
  const [tA, tD] = sq(scene, 1, 'a d');
  const tB = sq(scene, 1, 'b e')[0];
  const tX = wf(scene, 1, 'x');
  const tArc = wf(scene, 2, 'little x');
  const picks = [wf(scene, 3, 'thirty'), wf(scene, 3, 'forty five'), wf(scene, 3, 'sixty'), wf(scene, 3, 'ninety'), wf(scene, 3, 'one hundred thirty five')];
  void tA;
  void tD;
  return (
    <Bg>
      <QCard scene={scene} marks />
      <ChipRow x={Q_X} y={CHIPS_Y} start={12} pulseAt={(i) => picks[i]} />
      <Stage>
        <Base g={g} p={ease(f, 0, 30)} ad={ease(f, wf(scene, 1, 'a d'), 14)} be={ease(f, tB, 14)} x={vis(f, tX)} pulseAt={(k) => lets[k]}>
          <XArc g={g} p={ease(f, tArc, 14)} o={vis(f, tArc)} label="x°" />
        </Base>
      </Stage>
    </Bg>
  );
};

// ---------- asked / pause ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = F8;
  const fadeC = 1 - ease(f, at(scene, 1, 0), 10);
  const [A, B, X] = [vp(g, 'A'), vp(g, 'B'), pX(g)];
  return (
    <Bg>
      <QCard />
      <ChipRow x={Q_X} y={CHIPS_Y} start={0} />
      <Stage>
        <Base g={g} x={1}>
          {range(8).map((k) => <Tick key={'t' + k} a={vk(g, k)} b={vk(g, (k + 1) % 8)} color={INK} o={ease(f, at(scene, 0, 0.12 + k * 0.03), 8)} />)}
          {range(8).map((k) => <Arc key={'c' + k} V={vk(g, k)} P={vk(g, (k + 7) % 8)} Q={vk(g, (k + 1) % 8)} r={50} color={GREEN} w={8} p={ease(f, at(scene, 0, 0.5 + k * 0.03), 10)} o={fadeC} />)}
          <Poly pts={[A, B, X]} progress={ease(f, wf(scene, 1, 'triangle'), 14)} color={AMB} width={7} fill={AMB} fillOpacity={0.25} />
          <XArc g={g} p={ease(f, wf(scene, 1, 'a x b'), 12)} o={vis(f, wf(scene, 1, 'a x b'))} label="x°" />
        </Base>
      </Stage>
      <Txt x={Q_X} y={560} start={at(scene, 0, 0.3)} end={at(scene, 1, 0)} size={52} w={940}>8 equal sides, 8 equal corners</Txt>
      <Txt x={Q_X} y={560} start={wf(scene, 1, 'inside')} size={52} w={940} color={AMB}>We want angle AXB, at X</Txt>
    </Bg>
  );
};
const Pause: SceneComponent = ({ scene }) => (
  <Bg>
    <QCard />
    <ChipRow x={Q_X} y={CHIPS_Y} start={0} />
    <Stage>
      <Base g={F8} x={1}>
        <XArc g={F8} label="?" />
      </Base>
    </Stage>
    <div style={{ position: 'absolute', inset: 0, transform: 'scale(0.62)', transformOrigin: '1410px 675px' }}>
      <Countdown scene={scene} seconds={5} x={1410} y={675} tick={TICK} />
    </div>
  </Bg>
);

// ---------- sol1-corner ----------
const Corner: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = F8;
  const [A, B, C_] = [vp(g, 'A'), vp(g, 'B'), vp(g, 'C')];
  const tQ = wf(scene, 0, 'each corner');
  const t0 = wf(scene, 1, 'draw', 0, 6);
  const tSix = wf(scene, 1, 'six');
  const dt = Math.max(4, Math.round((tSix - t0) / 5));
  const [e8, e2] = [wf(scene, 1, 'eight'), wf(scene, 1, 'two')];
  const [s6] = sq(scene, 2, 'six');
  const t1080 = wf(scene, 2, 'one thousand');
  const tShare = wf(scene, 2, 'eight corners');
  const t135 = wf(scene, 2, 'one hundred thirty five', 0, -2);
  const tris = ['C', 'D', 'E', 'F', 'G', 'H'];
  return (
    <Bg>
      <Stage>
        <Base g={g} ad={0} be={0}>
          {range(6).map((i) => {
            const tt = t0 + i * dt;
            const P1 = vp(g, i === 0 ? 'B' : tris[i - 1]);
            const P2 = vp(g, tris[i]);
            return (
              <g key={i}>
                <Poly pts={[A, P1, P2]} progress={ease(f, tt, 10)} color={i % 2 ? BLUE : VIO} width={4} fill={i % 2 ? BLUE : VIO} fillOpacity={0.22} />
                {i < 5 && <Seg a={A} b={P2} color={INK} w={5} p={ease(f, tt, 10)} />}
              </g>
            );
          })}
          <Arc V={B} P={A} Q={C_} r={80} color={AMB} w={12} p={ease(f, tQ, 14)} />
          {(() => { const q = bis(B, A, C_, 170); return <Lab x={q[0]} y={q[1]} color={AMB} size={70} o={vis(f, tQ + 4, t135 - 4)}>?</Lab>; })()}
          {(() => { const q = bis(B, A, C_, 170); return <Lab x={q[0]} y={q[1]} color={AMB} size={56} o={vis(f, t135)}>135°</Lab>; })()}
        </Base>
      </Stage>
      <Txt x={ROW_X} y={150} start={tQ} end={t0 - 6} color={AMB} size={60}>Each corner = ?</Txt>
      <Eq y={150} parts={[[T`8`, e8], [T`-\;2`, e2], [T`= 6`, tSix]]} />
      <Count x={1640} y={220} t0={t0} dt={dt} max={6} color={BLUE} start={t0} />
      <Eq y={340} parts={[[T`6 \times 180^\circ`, s6], [T`= 1080^\circ`, t1080 + 8]]} />
      <Eq y={500} parts={[[T`1080^\circ \div 8`, tShare], [T`= 135^\circ`, t135]]} lastColor={AMB} />
    </Bg>
  );
};

// ---------- sol1-copy ----------
const Copy: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = F8;
  const [A, B, C_, D, E] = ['A', 'B', 'C', 'D', 'E'].map((c) => vp(g, c));
  const tFill = wf(scene, 0, 'shape');
  const [s1] = sq(scene, 0, 'three');
  const dts = Math.round((wf(scene, 0, 'sides') - s1) / 3);
  const tAD = wf(scene, 0, 'diagonal');
  const tBCDE = wf(scene, 1, 'b c d e');
  const tMove = wf(scene, 1, 'one step around');
  const land = tMove + 36;
  const rot = -45 * ease(f, tMove, 34);
  const tCB = wf(scene, 2, 'corner b');
  const tA = wf(scene, 2, 'corner a');
  const tEq = wf(scene, 2, 'equals');
  const tGreen = wf(scene, 3, 'green');
  const colA = (f2: number) => (f2 >= tGreen ? GREEN : VIO);
  const colB = (f2: number) => (f2 >= tGreen ? GREEN : TEAL);
  const aM = bis(A, B, D, 70), bM = bis(B, C_, E, 70);
  return (
    <Bg>
      <Stage>
        <Base g={g} be={ease(f, tBCDE, 12)}>
          <Poly pts={[A, B, C_, D]} progress={ease(f, tFill, 16)} color={VIO} width={9} fill={VIO} fillOpacity={0.2} />
          {[[A, B], [B, C_], [C_, D]].map(([p, q], i) => <Seg key={i} a={p} b={q} color={VIO} w={20} o={0.8 * vis(f, s1 + i * dts, s1 + i * dts + 22)} />)}
          <Seg a={A} b={D} color={VIO} w={20} o={0.8 * vis(f, tAD, tAD + 24)} />
          <Poly pts={[B, C_, D, E]} progress={ease(f, tBCDE, 16)} color={TEAL} width={8} dashed />
          <Ghost g={g} rot={rot} color={VIO} fill={SOFT_V} o={f >= tMove ? 1 - ease(f, land, 10) : 0} />
          <Ghost g={g} rot={-45} color={TEAL} fill={SOFT_T} o={ease(f, land, 10)} />
          <Arc V={B} P={C_} Q={E} r={70} color={colB(f)} w={12} p={ease(f, tCB, 12)} />
          <Arc V={A} P={B} Q={D} r={70} color={colA(f)} w={12} p={ease(f, tA, 12)} />
          <Seg a={aM} b={bM} color={INK} w={5} dash="9 9" p={ease(f, tEq, 12)} o={0.85} />
        </Base>
      </Stage>
      <Tag x={ROW_X} y={150} start={wf(scene, 0, 'a b c d')} color={VIO}>Shape ABCD</Tag>
      <Tag x={ROW_X} y={290} start={tBCDE} color={TEAL}>Shape BCDE</Tag>
      <Eq y={450} parts={[[T`\angle CBE = \angle BAD`, tEq]]} />
      <Txt x={ROW_X} y={600} start={wf(scene, 3, 'we')} color={GREEN} size={56}>Both green: no size needed!</Txt>
    </Bg>
  );
};

// ---------- sol1-x ----------
const SolX: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = F8;
  const [A, B, C_, E, X] = ['A', 'B', 'C', 'E'].map((c) => vp(g, c)).concat([pX(g)]) as Pt[];
  const tTri = wf(scene, 0, 'triangle');
  const tGA = wf(scene, 0, 'green');
  const tWhole = wf(scene, 1, 'whole');
  const t135 = wf(scene, 1, 'one hundred thirty five');
  const tGB = wf(scene, 1, 'green');
  const tRest = wf(scene, 1, 'taken away');
  const tAdd = wf(scene, 2, 'add');
  const tCancel = wf(scene, 2, 'cancel');
  const tTot = wf(scene, 2, 'one hundred thirty five');
  const t180 = wf(scene, 3, 'one hundred eighty');
  const tAns = at(scene, 4, 0);
  const tChoice = wf(scene, 4, 'that\'s');
  return (
    <Bg>
      <Stage>
        <Base g={g} x={1}>
          <Poly pts={[A, B, X]} progress={ease(f, tTri, 14)} color={AMB} width={7} fill={AMB} fillOpacity={0.22} />
          <Arc V={A} P={B} Q={X} r={70} color={GREEN} w={12} p={ease(f, tGA, 12)} />
          <Arc V={B} P={A} Q={C_} r={155} color={INK} w={7} p={ease(f, tWhole, 14)} o={1 - ease(f, tAns - 8, 8)} />
          <Arc V={B} P={C_} Q={E} r={70} color={GREEN} w={12} p={ease(f, tGB, 12)} />
          <Arc V={B} P={E} Q={A} r={70} color={BLUE} w={12} p={ease(f, tRest, 12)} />
          <XArc g={g} p={ease(f, tTri, 12)} o={1} label={f >= tAns ? '45°' : undefined} lo={vis(f, tAns)} />
        </Base>
      </Stage>
      <Eq y={135} parts={[[T`\angle XAB = ${G_}`, tGA]]} />
      <Eq y={235} parts={[[T`\angle ABC = 135^\circ`, t135]]} end={tRest - 8} />
      <Eq y={235} parts={[[T`\angle ABX = 135^\circ - ${G_}`, tRest]]} />
      <Eq y={365} parts={[[T`${G_} + (135^\circ - ${G_})`, tAdd]]} end={tCancel} />
      <Eq y={365} parts={[[T`${X_} + (135^\circ - ${X_})`, tCancel]]} />
      <Eq y={465} parts={[[T`= 135^\circ`, tTot]]} />
      <Eq y={575} parts={[[T`180^\circ - 135^\circ = `, t180], [T`?`, t180 + 4]]} end={tAns} />
      <Eq y={575} parts={[[T`180^\circ - 135^\circ \textcolor{#21c45d}{{}= 45^\circ}`, tAns]]} />
      <ChipRow x={Q_X} y={700} start={at(scene, 3, 0)} lit={1} litAt={tChoice} />
      <Confetti x={1720} y={490} start={tChoice} seed={11} />
      <Badge x={1720} y={490} value="45°" start={tChoice} />
    </Bg>
  );
};

// ---------- sol2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = F8;
  const [A, B, C_, D, E] = ['A', 'B', 'C', 'D', 'E'].map((c) => vp(g, c));
  const X = pX(g);
  const tFour = wf(scene, 0, 'four');
  const t360 = wf(scene, 0, 'three hundred sixty');
  const tCorn = wf(scene, 1, 'corners b');
  const t135 = wf(scene, 1, 'one hundred thirty five');
  const tEach = wf(scene, 1, 'each');
  const t270 = wf(scene, 1, 'two hundred seventy');
  const tAD = wf(scene, 2, 'a and d');
  const tMir = wf(scene, 2, 'same from both');
  const t45 = wf(scene, 2, 'forty five');
  const tGreen = wf(scene, 3, 'green');
  const t45b = wf(scene, 3, 'forty five');
  const tABE = wf(scene, 3, 'angle a b e');
  const t135b = wf(scene, 3, 'one hundred thirty five');
  const tMinus = wf(scene, 3, 'minus');
  const t90 = wf(scene, 3, 'ninety');
  const tTri = wf(scene, 4, 'triangle');
  const t180 = wf(scene, 4, 'one hundred eighty');
  const tFin = wf(scene, 4, 'forty five', 0, 0, 1) ;
  const tTip = wf(scene, 5, 'when you want');
  const tEnd = tTip - 12;
  const M1 = lerpP(A, D, 0.5), M2 = lerpP(B, C_, 0.5);
  const ext = (a: Pt, b: Pt, k: number): Pt => [b[0] + (b[0] - a[0]) * k, b[1] + (b[1] - a[1]) * k];
  const lB = bis(B, A, C_, 105), lC = bis(C_, B, D, 100);
  const lA = ((q): Pt => [q[0], q[1] + 9])(bis(A, B, D, 126)), lD = bis(D, C_, A, 132);
  const lCBE = bis(B, C_, E, 140);
  const triO = ease(f, tTri, 14);
  return (
    <Bg>
      <Stage>
        <Base g={g} x={f >= tTri ? 1 : 0}>
          <Poly pts={[A, B, C_, D]} progress={ease(f, tFour - 14, 16)} color={VIO} width={8} fill={VIO} fillOpacity={0.2 * (1 - triO)} opacity={1 - 0.6 * triO} />
          <Poly pts={[A, B, X]} progress={triO} color={AMB} width={7} fill={AMB} fillOpacity={0.22} />
          <Arc V={B} P={A} Q={C_} r={70} color={VIO} w={11} p={ease(f, tCorn, 12)} o={1 - ease(f, tGreen - 6, 8)} />
          <Arc V={C_} P={B} Q={D} r={70} color={VIO} w={11} p={ease(f, tCorn + 10, 12)} o={1 - ease(f, tGreen - 6, 8)} />
          <Lab x={lB[0]} y={lB[1]} size={52} o={vis(f, t135, tGreen - 6)}>135°</Lab>
          <Lab x={lC[0]} y={lC[1]} size={52} o={vis(f, tEach, tGreen - 6)}>135°</Lab>
          <Seg a={ext(M2, M1, 0.18)} b={ext(M1, M2, 0.18)} color={INK} w={5} dash="10 9" p={ease(f, tMir, 14)} o={0.85 * (1 - ease(f, tGreen - 6, 8))} />
          <Arc V={A} P={B} Q={D} r={70} color={GREEN} w={12} p={ease(f, tAD, 12)} />
          <Arc V={D} P={C_} Q={A} r={70} color={GREEN} w={12} p={ease(f, tAD + 6, 12)} />
          <Lab x={lA[0]} y={lA[1]} color={GREEN} size={52} o={vis(f, t45)}>45°</Lab>
          <Lab x={lD[0]} y={lD[1]} color={GREEN} size={52} o={vis(f, t45 + 4)}>45°</Lab>
          <Arc V={B} P={C_} Q={E} r={80} color={GREEN} w={12} p={ease(f, tGreen, 12)} />
          <Lab x={lCBE[0]} y={lCBE[1]} color={GREEN} size={52} o={vis(f, t45b)}>45°</Lab>
          <Arc V={B} P={E} Q={A} r={80} color={BLUE} w={12} p={ease(f, tABE, 12)} o={1 - ease(f, t90, 8)} />
          <Square V={B} P={A} Q={E} color={BLUE} o={vis(f, t90)} />
          <XArc g={g} p={ease(f, tTri, 12)} o={vis(f, tTri)} label={f >= tFin ? '45°' : undefined} lo={vis(f, tFin)} />
        </Base>
      </Stage>
      <Eq y={150} parts={[[T`\text{4-sided shape:}`, tFour], [T`360^\circ`, t360]]} end={tEnd} />
      <Eq y={265} parts={[[T`135^\circ`, t135], [T`+\;135^\circ`, tEach], [T`= 270^\circ`, t270]]} end={tEnd} />
      <Eq y={380} parts={[[T`360^\circ - 270^\circ = 90^\circ`, at(scene, 2, 0)]]} end={tEnd} />
      <Eq y={495} parts={[[T`\angle ABE =`, tABE], [T`135^\circ`, t135b], [T`-\;45^\circ`, tMinus], [T`= 90^\circ`, t90]]} lastColor={BLUE} end={tEnd} />
      <Eq y={610} parts={[[T`180^\circ - 45^\circ - 90^\circ`, t180], [T`= 45^\circ`, tFin]]} lastColor={OK} end={tEnd} />
      <Card x={ROW_X} y={300} w={900} start={tTip} color={GREEN} style={{ fontSize: 56, fontWeight: 800, lineHeight: 1.3 }}>
        Pick this one to check every angle, one step at a time
      </Card>
    </Bg>
  );
};

// ---------- traps ----------
const TCARDS: [number, number][] = [[60, 125], [980, 125], [60, 480], [980, 480]];
const TW = 900, TH = 335;
const TrapCard: React.FC<{ k: number; start: number; head: string; tex?: React.ReactNode; tag: string; tagAt: number; strikeAt: number; fig: React.ReactNode }> = ({ k, start, head, tex, tag, tagAt, strikeAt, fig }) => {
  const f = useCurrentFrame();
  const [x, y] = TCARDS[k];
  return (
    <>
      <Card x={x} y={y} w={TW} start={start} color={RED} style={{ height: TH, padding: 0 }}>{null}</Card>
      <div style={{ position: 'absolute', left: x + 310, top: y + 22, ...fadeUp(f, start + 4) }}>
        <div style={{ fontSize: 60, fontWeight: 900, display: 'flex', alignItems: 'center', gap: 22 }}>
          <Strike p={ease(f, strikeAt, 12)}><span>{head}</span></Strike>
          <span style={{ color: RED, fontSize: 72, opacity: ease(f, strikeAt + 4, 8) }}>✗</span>
        </div>
        <div style={{ marginTop: 16, height: 80, position: 'relative' }}>{tex}</div>
        <div style={{ marginTop: 14 }}>
          <span style={{ background: RED, color: '#fff', borderRadius: 999, padding: '6px 26px', fontSize: 48, fontWeight: 800, whiteSpace: 'nowrap', opacity: ease(f, tagAt, 10) }}>{tag}</span>
        </div>
      </div>
      <Stage>
        <g opacity={ease(f, start + 2, 12)}>{fig}</g>
      </Stage>
    </>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const mini = (k: number) => mk(8, TCARDS[k][0] + 150, TCARDS[k][1] + 168, 98);
  const MF: React.FC<{ g: Fig; be?: boolean; ad?: boolean; letters: string; children?: React.ReactNode }> = ({ g, be, ad, letters, children }) => (
    <>
      <Poly pts={range(8).map((i) => vk(g, i))} color={INK} width={5} fill="#cfd6e6" fillOpacity={0.4} />
      {ad && <Seg a={vp(g, 'A')} b={vp(g, 'D')} color={INK} w={5} />}
      {be && <Seg a={vp(g, 'B')} b={vp(g, 'E')} color={INK} w={5} />}
      {children}
      {letters.split('').map((c) => {
        const p = vp(g, c, 1.0);
        const q: Pt = c === 'X' ? pX(g) : p;
        const L: Pt = c === 'X' ? [q[0] - 36, q[1] - 16] : [p[0] + (p[0] - g.cx) * 0.34, p[1] + (p[1] - g.cy) * 0.34];
        return <g key={c}>{c === 'X' && <Dot at={q} color={AMB} r={9} />}<Lab x={L[0]} y={L[1]} size={48} color={c === 'X' ? AMB : INK}>{c}</Lab></g>;
      })}
    </>
  );
  const [g0, g1, g2, g3] = [mini(0), mini(1), mini(2), mini(3)];
  const tex = (t: string, at_: number) => <span style={{ opacity: ease(f, at_, 10), display: 'inline-block' }}><Tex tex={t} size={58} /></span>;
  const cb = (g: Fig) => ({ A: vp(g, 'A'), B: vp(g, 'B'), X: pX(g), C: vp(g, 'C'), E: vp(g, 'E') });
  const p1 = cb(g1), p2 = cb(g2), p3 = cb(g3), p0 = cb(g0);
  const tThree = wf(scene, 2, 'three equal');
  const tBut = wf(scene, 2, 'but one');
  const tNinety = wf(scene, 2, 'ninety');
  const tA45 = wf(scene, 3, 'forty five');
  const tA90 = wf(scene, 3, 'ninety');
  const triO = (c: typeof p3) => <Poly pts={[c.A, c.B, c.X]} color={AMB} width={5} fill={AMB} fillOpacity={0.25} />;
  const arcs = (c: typeof p3, o: number, r = 30) => (
    <>
      <Arc V={c.A} P={c.B} Q={c.X} r={r} color={RED} w={7} dash="7 6" o={o} />
      <Arc V={c.B} P={c.X} Q={c.A} r={r} color={RED} w={7} dash="7 6" o={o} />
      <Arc V={c.X} P={c.A} Q={c.B} r={r} color={RED} w={7} dash="7 6" o={o} />
    </>
  );
  const bx = p2.B;
  return (
    <Bg>
      <TrapCard k={0} start={a(0, 0)} head="E · 135°" tag="the corner, not x" tagAt={wf(scene, 0, 'not')} strikeAt={wf(scene, 0, 'not')}
        tex={tex(T`\angle ABC = 135^\circ`, wf(scene, 0, 'whole corner'))}
        fig={<MF g={g0} letters="ABC"><Arc V={p0.B} P={p0.A} Q={p0.C} r={40} color={BLUE} w={9} p={ease(f, wf(scene, 0, 'whole corner'), 12)} /></MF>} />
      <TrapCard k={1} start={a(1, 0)} head="D · 90°" tag="at B, not X" tagAt={wf(scene, 1, 'but')} strikeAt={wf(scene, 1, 'but')}
        tex={tex(T`\angle ABE = 90^\circ`, wf(scene, 1, 'angle a b e'))}
        fig={<MF g={g1} be letters="ABE"><Square V={p1.B} P={p1.A} Q={p1.E} s={32} color={BLUE} o={ease(f, wf(scene, 1, 'angle a b e'), 10)} /></MF>} />
      <TrapCard k={2} start={a(2, 0)} head="C · 60°" tag="one angle is 90°" tagAt={tNinety} strikeAt={tBut}
        tex={tex(T`180^\circ \div 3 = 60^\circ`, wf(scene, 2, 'three equal'))}
        fig={
          <MF g={g2} ad be letters="ABX">
            {triO(p2)}
            {arcs(p2, ease(f, tThree, 10) * (1 - ease(f, tBut, 12)))}
            <Square V={bx} P={p2.A} Q={p2.X} s={26} color={BLUE} o={ease(f, tNinety, 10)} />
          </MF>
        } />
      <TrapCard k={3} start={a(3, 0)} head="A · 30°" tag="= 165°, not 180°" tagAt={wf(scene, 3, 'one hundred sixty five')} strikeAt={wf(scene, 3, 'doesn\'t')}
        tex={
          <Eq x={0} y={0} size={56} parts={[[T`30^\circ`, wf(scene, 3, 'thirty')], [T`+\;45^\circ`, tA45], [T`+\;90^\circ`, tA90]]} />
        }
        fig={
          <MF g={g3} ad be letters="ABX">
            {triO(p3)}
            <Arc V={p3.A} P={p3.B} Q={p3.X} r={30} color={GREEN} w={8} p={ease(f, tA45, 10)} />
            <Square V={p3.B} P={p3.A} Q={p3.X} s={26} color={BLUE} o={ease(f, tA90, 10)} />
          </MF>
        } />
    </Bg>
  );
};

// ---------- variant ----------
const VCard: React.FC<{ start: number; marks?: Scene }> = ({ start, marks }) => (
  <Card x={ROW_X} y={125} w={920} start={start} style={{ fontSize: 48, fontWeight: 600, lineHeight: 1.3 }}>
    <div style={{ display: 'inline-block', background: VIO, color: '#fff', borderRadius: 999, padding: '2px 24px', fontSize: 48, fontWeight: 800, marginBottom: 8 }}>Regular 9-gon</div>
    <div>
      ABCDEFGHI is a {marks ? <Mark on={wf(marks, 0, 'regular polygon')}>regular polygon with 9 sides</Mark> : 'regular polygon with 9 sides'}.<br />Diagonals AD and BE cross at X.
    </div>
  </Card>
);
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = F9;
  const tD = wf(scene, 1, 'a d');
  const tB = sq(scene, 1, 'b e')[0];
  const tX = wf(scene, 1, 'x');
  const tQ = wf(scene, 1, 'angle');
  return (
    <Bg>
      <Stage>
        <Base g={g} p={ease(f, 0, 30)} ad={ease(f, tD, 14)} be={ease(f, tB, 14)} x={vis(f, tX)}>
          <XArc g={g} p={ease(f, tQ, 12)} o={vis(f, tQ)} label="?" />
        </Base>
      </Stage>
      <VCard start={0} marks={scene} />
      <Eq y={435} parts={[[T`\angle AXB = {?}`, tQ]]} color={AMB} size={70} />
    </Bg>
  );
};
const Try2: SceneComponent = ({ scene }) => (
  <Bg>
    <Stage>
      <Base g={F9} x={1}>
        <XArc g={F9} label="?" />
      </Base>
    </Stage>
    <VCard start={0} />
    <Eq y={435} parts={[[T`\angle AXB = {?}`, 0]]} color={AMB} size={70} />
    <div style={{ position: 'absolute', inset: 0, transform: 'scale(0.62)', transformOrigin: '1410px 700px' }}>
      <Countdown scene={scene} seconds={5} x={1410} y={700} tick={TICK} />
    </div>
  </Bg>
);

// ---------- variant-answer ----------
const VAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = F9;
  const [A, B, C_, D, E] = ['A', 'B', 'C', 'D', 'E'].map((c) => vp(g, c));
  const tSeven = wf(scene, 0, 'seven');
  const tFan = wf(scene, 0, 'seven triangles', 1, 4);
  const dt = 5;
  const t1260 = wf(scene, 0, 'one thousand');
  const tNine = wf(scene, 0, 'nine corners');
  const t140 = wf(scene, 0, 'one hundred forty');
  const tShape = wf(scene, 1, 'a b c d');
  const tBCDE = wf(scene, 1, 'b c d e');
  const tMove = wf(scene, 1, 'copies');
  const tGreen = wf(scene, 1, 'green');
  const tCancel = wf(scene, 2, 'cancel');
  const t140b = wf(scene, 2, 'one hundred forty');
  const tTake = at(scene, 3, 0);
  const tAns = at(scene, 4, 0);
  const rot = -40 * ease(f, tMove, 30);
  return (
    <Bg>
      <Stage>
        <Base g={g} be={ease(f, tBCDE, 14)} x={vis(f, tBCDE + 12)}>
          {['C', 'D', 'E', 'F', 'G', 'H'].map((c, i) => <Seg key={c} a={A} b={vp(g, c)} color={BLUE} w={4} p={ease(f, tFan + i * dt, 8)} o={0.9 * (1 - ease(f, tShape - 8, 10))} />)}
          <Poly pts={[A, B, C_, D]} progress={ease(f, tShape, 14)} color={VIO} width={8} fill={VIO} fillOpacity={0.2} />
          <g transform={`rotate(${rot} ${g.cx} ${g.cy})`}>
            <Poly pts={[A, B, C_, D]} color={TEAL} width={8} fill={TEAL} fillOpacity={0.22} opacity={ease(f, tMove, 6)} />
          </g>
          <Poly pts={[A, B, pX(g)]} progress={ease(f, tTake, 12)} color={AMB} width={7} fill={AMB} fillOpacity={0.22} />
          <Arc V={A} P={B} Q={D} r={70} color={GREEN} w={12} p={ease(f, tGreen, 12)} />
          <Arc V={B} P={C_} Q={E} r={70} color={GREEN} w={12} p={ease(f, tGreen + 6, 12)} />
          <XArc g={g} p={ease(f, tAns, 12)} o={f >= tAns ? 1 : 0} label="40°" />
        </Base>
      </Stage>
      <Eq y={150} parts={[[T`7 \times 180^\circ`, tSeven], [T`= 1260^\circ`, t1260]]} />
      <Count x={1640} y={220} t0={tFan} dt={dt * 1} max={7} color={BLUE} start={tFan} end={tShape - 8} />
      <Eq y={300} parts={[[T`1260^\circ \div 9`, tNine], [T`= 140^\circ`, t140]]} />
      <Eq y={450} parts={[[`${G_} + (140^\\circ - ${G_})`, tCancel - 20]]} end={tCancel} size={60} />
      <Eq y={450} parts={[[T`${X_} + (140^\circ - ${X_})`, tCancel]]} size={60} />
      <Eq y={580} parts={[[T`= 140^\circ`, t140b]]} />
      <Eq y={700} parts={[[T`180^\circ - 140^\circ = `, tTake], [T`?`, tTake + 4]]} end={tAns} />
      <Eq y={700} parts={[[T`180^\circ - 140^\circ \textcolor{#21c45d}{{}= 40^\circ}`, tAns]]} />
      <Confetti x={1700} y={330} start={tAns} seed={7} />
      <Badge x={1700} y={330} value="40°" start={tAns} />
    </Bg>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = F8;
  const g10 = F10;
  const [A, B, C_, D, E] = ['A', 'B', 'C', 'D', 'E'].map((c) => vp(g, c));
  const tEqual = wf(scene, 0, 'equal angles');
  const tCopy = wf(scene, 0, 'look for');
  const tMatch = wf(scene, 0, 'match');
  const tTen = at(scene, 1, 0);
  const tKeep = wf(scene, 1, 'keep hunting');
  const rot = -45 * ease(f, tCopy, 30);
  const o8 = 1 - ease(f, tTen - 6, 10);
  return (
    <Bg>
      <Stage>
        <g opacity={o8}>
          <Base g={g} x={0}>
            <Poly pts={[A, B, C_, D]} color={VIO} width={8} fill={VIO} fillOpacity={0.2} progress={ease(f, tMatch - 10, 12)} />
            <g transform={`rotate(${rot} ${g.cx} ${g.cy})`}>
              <Poly pts={[A, B, C_, D]} color={TEAL} width={8} fill={TEAL} fillOpacity={0.22} opacity={ease(f, tCopy, 6)} />
            </g>
            <Arc V={A} P={B} Q={D} r={70} color={GREEN} w={12} p={ease(f, tEqual, 12)} />
            <Arc V={B} P={C_} Q={E} r={70} color={GREEN} w={12} p={ease(f, tEqual + 6, 12)} />
          </Base>
        </g>
        <g opacity={ease(f, tTen, 12)}>
          <Base g={g10} p={ease(f, tTen, 24)} ad={ease(f, tTen + 14, 12)} be={ease(f, tTen + 22, 12)} x={vis(f, tTen + 34)} />
        </g>
      </Stage>
      <Card x={ROW_X} y={200} w={900} start={tCopy} end={tTen - 6} color={GREEN} style={{ fontSize: 56, fontWeight: 800, lineHeight: 1.3 }}>
        Same shape → same angle → they cancel
      </Card>
      <SignOff start={tKeep} text="Keep hunting for copies!" />
    </Bg>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-corner': Corner,
  'sol1-copy': Copy,
  'sol1-x': SolX,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null);

// ---------- thumbnail: "How Big Is x?" with the crossing and a red x° arc, no numbers ----------
export const Thumb: React.FC = () => {
  const g = mk(8, 350, 322, 232);
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['How', 'Big', 'Is x?']}>
      <svg viewBox="0 0 700 640" style={{ width: '100%', height: '100%' }}>
        <Base g={g}>
          <XArc g={g} label="x°" color={RED} size={68} />
        </Base>
      </svg>
    </ThumbFrame>
  );
};
