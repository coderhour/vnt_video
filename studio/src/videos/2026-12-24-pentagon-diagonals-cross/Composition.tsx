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

export const SLUG = '2026-12-24-pentagon-diagonals-cross';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`);
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const GREEN = C.primary; // the wanted angle
const VIO = C.violet; // triangle ABC
const TEAL = '#12a5b5'; // triangle EAB
const YEL = C.amber; // triangle APB
const RED = C.red; // traps
const OK = C.green; // answers
const INK = C.ink;
const FONT = 'Nunito, sans-serif';
const INF = 1e9;

// ---------- word timing (words.json): a phrase that is not found throws ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] => {
  const w = (WORDS as unknown as Words)[`${s.id}:${i}`];
  if (!w) throw new Error(`no words for ${s.id}:${i}`);
  return w.flatMap(([x, f]) => x.split('-').map((p): [string, number] => [p, f]));
};
/** Scene-relative frame of a spoken phrase in line i (`nth` = which match, `off` = frames later). */
const wf = (s: Scene, i: number, phrase: string, nth = 0, off = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" (#${nth}) not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

// ---------- geometry (bank figure, y down) ----------
const BP: Record<string, Pt> = { A: [70.7, 216.6], B: [189.3, 216.6], C: [226, 103.7], D: [130, 34], E: [34, 103.7], P: [130, 173.5] };
/** Bank coords to pixels: bank point (130, 124) lands on (cx, cy), k px per unit. */
const mk = (cx: number, cy: number, k: number) => (n: string): Pt => [cx + (BP[n][0] - 130) * k, cy + (BP[n][1] - 124) * k];
type Tf = (n: string) => Pt;
/** Regular hexagon, side AB at the bottom, letters counterclockwise; P = AC x BF. */
const mkHex = (cx: number, cy: number, R: number): Tf => {
  const h = 0.8660254 * R;
  const V: Record<string, Pt> = { A: [-R / 2, h], B: [R / 2, h], C: [R, 0], D: [R / 2, -h], E: [-R / 2, -h], F: [-R, 0], P: [0, h / 1.5] };
  return (n) => [cx + V[n][0], cy + V[n][1]];
};

const ang = (V: Pt, P: Pt) => Math.atan2(P[1] - V[1], P[0] - V[0]);
const lerpP = (a: Pt, b: Pt, t: number): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const cen3 = (a: Pt, b: Pt, c: Pt): Pt => [(a[0] + b[0] + c[0]) / 3, (a[1] + b[1] + c[1]) / 3];
const vis = (f: number, start: number, end: number = INF) => ease(f, start, 12) * (end >= INF ? 1 : 1 - ease(f, end, 10));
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

const sweep = (V: Pt, P: Pt, Q: Pt) => {
  const a1 = ang(V, P);
  let d = ang(V, Q) - a1;
  while (d > Math.PI) d -= 2 * Math.PI;
  while (d <= -Math.PI) d += 2 * Math.PI;
  return { a1, d };
};
/** Angle arc at V from ray VP to ray VQ (the smaller sweep), growing with p. */
const Ang: React.FC<{ V: Pt; P: Pt; Q: Pt; r: number; color: string; w?: number; p?: number; o?: number; dash?: string }> = ({ V, P, Q, r, color, w = 9, p = 1, o = 1, dash }) => {
  if (p <= 0.01 || o <= 0.001) return null;
  const { a1, d } = sweep(V, P, Q);
  const a2 = a1 + d * p;
  return <path d={`M${V[0] + r * Math.cos(a1)} ${V[1] + r * Math.sin(a1)} A${r} ${r} 0 0 ${d > 0 ? 1 : 0} ${V[0] + r * Math.cos(a2)} ${V[1] + r * Math.sin(a2)}`} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash} opacity={o} />;
};

const Lab: React.FC<{ x: number; y: number; color?: string; size?: number; o?: number; s?: number; children: React.ReactNode }> = ({ x, y, color = INK, size = 52, o = 1, s = 1, children }) =>
  o <= 0.001 ? null : (
    <text transform={`translate(${x} ${y}) scale(${s})`} fontSize={Math.max(48, size)} fontWeight={900} fill={color} textAnchor="middle" dominantBaseline="central" opacity={o} fontFamily={FONT} stroke="#fff" strokeWidth={10} paintOrder="stroke" strokeLinejoin="round">
      {children}
    </text>
  );
/** Label on the bisector of the angle at V between P and Q. */
const AngLab: React.FC<{ V: Pt; P: Pt; Q: Pt; r: number; color: string; size?: number; o?: number; s?: number; children: React.ReactNode }> = ({ V, P, Q, r, color, size = 52, o = 1, s = 1, children }) => {
  const { a1, d } = sweep(V, P, Q);
  const m = a1 + d / 2;
  return <Lab x={V[0] + r * Math.cos(m)} y={V[1] + r * Math.sin(m)} color={color} size={size} o={o} s={s}>{children}</Lab>;
};
const Dot: React.FC<{ at: Pt; color: string; r?: number; o?: number }> = ({ at: p, color, r = 13, o = 1 }) => (o <= 0.001 ? null : <circle cx={p[0]} cy={p[1]} r={r} fill={color} stroke="#fff" strokeWidth={4} opacity={o} />);

const OFFS: Record<string, Pt> = { A: [-34, 38], B: [34, 38], C: [48, 4], D: [0, -42], E: [-48, 4], P: [0, -44] };
const Letters: React.FC<{ t: Tf; o?: number; skip?: string }> = ({ t, o = 1, skip = '' }) => (
  <>
    {'ABCDEP'.split('').map((n) => (skip.includes(n) ? null : <Lab key={n} x={t(n)[0] + OFFS[n][0]} y={t(n)[1] + OFFS[n][1]} size={50} o={o}>{n}</Lab>))}
  </>
);
const PENT = ['A', 'B', 'C', 'D', 'E'];
const Pent: React.FC<{ t: Tf; p?: number; o?: number; w?: number }> = ({ t, p = 1, o = 1, w = 8 }) => <Poly pts={PENT.map(t)} progress={p} color={INK} width={w} fill="#cfd6e6" fillOpacity={0.35} opacity={o} />;
/** The two diagonals AC and BE, each drawn on from its own frame; ink lines. */
const Diags: React.FC<{ t: Tf; f: number; s1?: number; s2?: number; w?: number; o?: number }> = ({ t, f, s1 = 0, s2 = 0, w = 7, o = 1 }) => (
  <>
    <Seg a={t('A')} b={t('C')} color={INK} w={w} p={ease(f, s1, 14)} o={o} />
    <Seg a={t('B')} b={t('E')} color={INK} w={w} p={ease(f, s2, 14)} o={o} />
  </>
);
const Tri: React.FC<{ pts: Pt[]; color: string; p?: number; o?: number; fo?: number; w?: number }> = ({ pts, color, p = 1, o = 1, fo = 0.2, w = 8 }) => <Poly pts={pts} progress={p} color={color} width={w} fill={color} fillOpacity={fo} opacity={o} />;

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
  return <div style={{ position: 'absolute', left: x, top: y, background: color, color: '#fff', borderRadius: 999, padding: '8px 30px', fontSize: 48, fontWeight: 800, whiteSpace: 'nowrap', opacity: o, transform: `translateY(${(1 - o) * 14}px)` }}>{children}</div>;
};
const TexAt: React.FC<{ x: number; y: number; tex: string; start: number; end?: number; size?: number; color?: string }> = ({ x, y, tex, start, end, size = 64, color = INK }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end);
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: o, transform: `translateY(${(1 - o) * 16}px)` }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};
/** Several KaTeX parts on one baseline, each fading in at its own frame (a total shows only when said). */
const EqSplit: React.FC<{ x: number; y: number; parts: [string, number][]; size?: number; color?: string; lastColor?: string; end?: number }> = ({ x, y, parts, size = 64, color = INK, lastColor, end = INF }) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => {
        const col = i === parts.length - 1 && lastColor ? lastColor : color;
        return (
          <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)` }}>
            <Tex tex={t} size={size} color={col} />
          </span>
        );
      })}
    </div>
  );
};

/** Answer choices as chips; `lit` turns one green from frame `litAt`; `pulseAt(i)` gives each chip's own pulse frame. */
const VALUES = ['36', '54', '72', '90', '108'];
const ChipRow: React.FC<{ x: number; y: number; start?: number; lit?: number; litAt?: number; pulseAt?: (i: number) => number }> = ({ x, y, start = 4, lit, litAt = 0, pulseAt }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 20 }}>
      {VALUES.map((v, i) => {
        const on = lit === i ? ease(f, litAt, 10) : 0;
        const s = pulseAt ? pulse(f, pulseAt(i)) : 1;
        return (
          <div key={i} style={{ ...fadeUp(f, start + i * 3, 10), background: on > 0.5 ? OK : C.card, color: on > 0.5 ? '#fff' : INK, borderRadius: 18, padding: '12px 22px', fontSize: 48, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', transform: `${fadeUp(f, start + i * 3, 10).transform} scale(${s * (1 + 0.1 * on)})` }}>
            <span style={{ color: on > 0.5 ? '#fff' : C.muted, fontSize: 48, marginRight: 10 }}>{'ABCDE'[i]}</span>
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

/** Plain words beside the figure. */
const Say: React.FC<{ x: number; y: number; size?: number; start?: number; color?: string; children: React.ReactNode }> = ({ x, y, size = 48, start = -INF, color = C.muted, children }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', left: x, top: y, fontSize: size, fontWeight: 800, color, whiteSpace: 'nowrap', opacity: start === -INF ? 1 : vis(f, start) }}>{children}</div>;
};
const NOTE = "Don't measure: work it out!"; // the regular shapes are true to scale

const Bg: React.FC<{ children: React.ReactNode }> = ({ children }) => <AbsoluteFill>{children}</AbsoluteFill>;

// ---------- placements ----------
const TQ = mk(430, 495, 3.0); // question / asked / pause cards
const TS = mk(540, 490, 3.0); // solution scenes (right panel from x = 1010)
const TT = mk(1390, 490, 3.0); // traps (cards on the left)
const Q_X = 860;

/** The wanted angle APE: arc + label between PA and PE. */
const Wanted: React.FC<{ t: Tf; p?: number; o?: number; label?: string; color?: string; s?: number; r?: number; lo?: number }> = ({ t, p = 1, o = 1, label = '?', color = GREEN, s = 1, r = 70, lo = 1 }) => (
  <>
    <Ang V={t('P')} P={t('A')} Q={t('E')} r={r} color={color} w={11} p={p} o={o} />
    <AngLab V={t('P')} P={t('A')} Q={t('E')} r={r + 58} color={color} size={label === '?' ? 60 : 54} o={o * lo * (p > 0.5 ? 1 : 0)} s={s}>{label}</AngLab>
  </>
);

// ---------- the question card ----------
const QCard: React.FC<{ scene?: Scene; marks?: boolean }> = ({ scene, marks = true }) => {
  const M_ = (on: number, c: React.ReactNode) => (marks ? <Mark on={on}>{c}</Mark> : c);
  const w = (i: number, p: string) => (scene ? wf(scene, i, p) : 0);
  return (
    <Card x={Q_X} y={120} w={1000} start={0} style={{ fontSize: 48, fontWeight: 600, lineHeight: 1.3, padding: '20px 34px' }}>
      ABCDE is a {M_(w(1, 'regular pentagon'), 'regular pentagon')}. {M_(w(2, 'diagonals'), 'Diagonals AC and BE')} cross at {M_(w(2, 'point p'), 'P')}, as shown. What is the measure, in degrees, of {M_(w(3, 'angle'), 'angle APE')}?
    </Card>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = mk(960, 480, 3.1);
  const cr = wf(scene, 0, 'cross');
  const ins = wf(scene, 0, 'inside');
  const an = wf(scene, 0, 'angle');
  return (
    <Bg>
      <Stage>
        <Pent t={t} p={ease(f, 2, 28)} />
        <Diags t={t} f={f} s1={cr} s2={ins} />
        <Dot at={t('P')} color={GREEN} o={vis(f, ins + 10)} />
        <Wanted t={t} p={ease(f, an, 14)} />
        <Letters t={t} o={vis(f, 20)} />
      </Stage>
    </Bg>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = TQ;
  const d = wf(scene, 2, 'diagonals');
  return (
    <Bg>
      <QCard scene={scene} />
      <ChipRow x={Q_X} y={440} start={6} pulseAt={(i) => wf(scene, 4, ['thirty six', 'fifty four', 'seventy two', 'ninety', 'one hundred eight'][i])} />
      <Say x={Q_X + 10} y={556} start={wf(scene, 3, 'angle')}>{NOTE}</Say>
      <Stage>
        <Pent t={t} />
        <Diags t={t} f={f} s1={d} s2={wf(scene, 2, 'and', 0, 0)} />
        <Dot at={t('P')} color={GREEN} o={vis(f, wf(scene, 2, 'point p'))} />
        <Wanted t={t} p={ease(f, wf(scene, 3, 'angle'), 16)} />
        <Letters t={t} skip={f < wf(scene, 2, 'point p') ? 'P' : ''} />
      </Stage>
    </Bg>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = TQ;
  const sides = [['A', 'B'], ['B', 'C'], ['C', 'D'], ['D', 'E'], ['E', 'A']];
  const nxt = (n: string) => PENT[(PENT.indexOf(n) + 1) % 5];
  const prv = (n: string) => PENT[(PENT.indexOf(n) + 4) % 5];
  const s0 = wf(scene, 0, 'sides');
  const c0 = wf(scene, 0, 'corners');
  const l1 = wf(scene, 1, 'angle');
  const glow = vis(f, wf(scene, 1, 'between'), INF);
  return (
    <Bg>
      <QCard marks={false} />
      <ChipRow x={Q_X} y={440} start={0} />
      <Stage>
        <Pent t={t} />
        {sides.map(([p, q], i) => <Ticks key={p} a={t(p)} b={t(q)} color={INK} o={ease(f, s0 + i * 5, 8)} />)}
        {PENT.map((n, i) => <Ang key={n} V={t(n)} P={t(prv(n))} Q={t(nxt(n))} r={50} color={YEL} w={9} p={ease(f, c0 + i * 6, 10)} o={1 - ease(f, l1, 10)} />)}
        <Diags t={t} f={f} s1={l1} s2={l1} />
        <Dot at={t('P')} color={GREEN} o={vis(f, l1)} />
        <Seg a={t('P')} b={t('A')} color={GREEN} w={13} o={glow} />
        <Seg a={t('P')} b={t('E')} color={GREEN} w={13} o={glow} />
        <Wanted t={t} p={ease(f, wf(scene, 1, 'between'), 14)} />
        <Letters t={t} skip={f < l1 ? 'P' : ''} />
      </Stage>
      <Say x={Q_X + 10} y={556}>{NOTE}</Say>
      <Tag x={Q_X} y={645} start={s0} color={INK}>5 equal sides</Tag>
      <Tag x={Q_X} y={738} start={c0} color={YEL}>5 equal corners</Tag>
    </Bg>
  );
};

// ---------- pause cards ----------
const Try1: SceneComponent = ({ scene }) => {
  const t = TQ;
  return (
    <Bg>
      <QCard marks={false} />
      <ChipRow x={Q_X} y={440} start={0} />
      <Stage>
        <Pent t={t} />
        <Diags t={t} f={999} />
        <Dot at={t('P')} color={GREEN} />
        <Wanted t={t} />
        <Letters t={t} />
      </Stage>
      <div style={{ position: 'absolute', inset: 0, transform: 'scale(0.62)', transformOrigin: '1660px 710px' }}>
        <Countdown scene={scene} seconds={5} x={1660} y={710} tick={TICK} label={<></>} />
      </div>
      <Say x={Q_X + 10} y={590} size={64} color={INK}>Pause &amp; try it!</Say>
      <Say x={Q_X + 10} y={690}>{NOTE}</Say>
    </Bg>
  );
};

// ---------- Solution 1, corner: the parent's scene, with this figure ----------
const Corner: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = TS;
  const [A, B, C, D, E] = PENT.map(t);
  const tris: { pts: Pt[]; c: string }[] = [
    { pts: [A, B, C], c: 'rgba(12,194,129,0.22)' },
    { pts: [A, C, D], c: 'rgba(123,97,255,0.2)' },
    { pts: [A, D, E], c: 'rgba(245,159,10,0.24)' },
  ];
  const nxt = (n: string) => PENT[(PENT.indexOf(n) + 1) % 5];
  const prv = (n: string) => PENT[(PENT.indexOf(n) + 4) % 5];
  const dTwo = wf(scene, 1, 'two');
  const dDiag = wf(scene, 1, 'diagonals');
  const three = wf(scene, 1, 'three triangles');
  const e180 = wf(scene, 2, 'one hundred eighty');
  const e540 = wf(scene, 2, 'five hundred forty');
  const l3 = wf(scene, 3, 'five equal');
  const e108 = wf(scene, 3, 'one hundred eight');
  return (
    <Bg>
      <Stage>
        {tris.map((q, i) => <path key={i} d={`M${q.pts.map((p) => p.join(' ')).join(' L')} Z`} fill={q.c} opacity={ease(f, three + i * 14, 10)} />)}
        <Pent t={t} p={1} />
        <Seg a={A} b={C} color={INK} w={7} p={ease(f, dTwo, 14)} />
        <Seg a={A} b={D} color={INK} w={7} p={ease(f, dDiag, 14)} />
        <Ang V={B} P={A} Q={C} r={80} color={YEL} w={12} p={ease(f, wf(scene, 0, 'corner'), 14)} />
        <AngLab V={B} P={A} Q={C} r={150} color={YEL} size={64} o={vis(f, wf(scene, 0, 'corner', 0, 4), e108)}>?</AngLab>
        {tris.map((q, i) => {
          const cn = cen3(q.pts[0], q.pts[1], q.pts[2]);
          const sh: Pt = i === 0 ? [-76, 45] : [0, 0]; // clear of the "?" at B
          return <Lab key={i} x={cn[0] + sh[0]} y={cn[1] + sh[1]} size={50} o={vis(f, e180 + i * 14, e540)}>180°</Lab>;
        })}
        {PENT.map((n, i) => <Ang key={n} V={t(n)} P={t(prv(n))} Q={t(nxt(n))} r={50} color={YEL} w={9} p={ease(f, l3 + i * 6, 10)} o={n === 'B' ? 0 : 1} />)}
        <AngLab V={B} P={A} Q={C} r={150} color={YEL} size={56} o={ease(f, e108, 12)}>108°</AngLab>
        <Letters t={t} skip="P" />
      </Stage>
      <Tag x={1010} y={170} start={dDiag} color={INK}>2 diagonals</Tag>
      <Tag x={1010} y={260} start={three} color={VIO}>3 triangles</Tag>
      <EqSplit x={1010} y={400} size={66} parts={[['3 \\times 180^\\circ', wf(scene, 2, 'three times')], ['= 540^\\circ', e540]]} />
      <EqSplit x={1010} y={540} size={66} lastColor={OK} parts={[['540^\\circ \\div 5', wf(scene, 3, 'five hundred forty')], ['= 108^\\circ', e108]]} />
    </Bg>
  );
};

// ---------- Solution 1, equal sides: 36 at PAB and PBA ----------
const Iso: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = TS;
  const [A, B, C, , E, P] = ['A', 'B', 'C', 'D', 'E', 'P'].map(t);
  const triABC = wf(scene, 0, 'triangle');
  const sides = wf(scene, 0, 'sides');
  const eqAng = wf(scene, 0, 'its angles');
  const b108 = wf(scene, 1, 'one hundred eight');
  const th1 = wf(scene, 2, 'thirty six');
  const pab = wf(scene, 2, 'angle p a b');
  const triEAB = wf(scene, 3, 'triangle');
  const a108 = wf(scene, 3, 'one hundred eight');
  const pba = wf(scene, 3, 'thirty six');
  return (
    <Bg>
      <Stage>
        <Tri pts={[A, B, C]} color={VIO} p={ease(f, triABC, 16)} fo={0.2} w={8} o={1} />
        <Tri pts={[E, A, B]} color={TEAL} p={ease(f, triEAB, 16)} fo={0.2} w={8} />
        <Pent t={t} />
        <Diags t={t} f={f} />
        <Dot at={P} color={GREEN} o={1} />
        <Ticks a={A} b={B} color={VIO} o={vis(f, sides)} />
        <Ticks a={B} b={C} color={VIO} o={vis(f, sides + 8)} />
        <Ang V={A} P={B} Q={C} r={70} color={VIO} w={11} p={ease(f, eqAng, 14)} />
        <Ang V={C} P={B} Q={A} r={80} color={VIO} w={11} p={ease(f, eqAng, 14)} />
        <Ang V={B} P={A} Q={C} r={70} color={YEL} w={11} p={ease(f, wf(scene, 1, 'angle at b'), 14)} />
        <AngLab V={B} P={A} Q={C} r={135} color={YEL} size={52} o={vis(f, b108, wf(scene, 3, 'triangle'))}>108°</AngLab>
        <AngLab V={A} P={B} Q={C} r={125} color={VIO} size={52} o={vis(f, pab)}>36°</AngLab>
        <AngLab V={C} P={B} Q={A} r={140} color={VIO} size={52} o={vis(f, th1 + 6)}>36°</AngLab>
        <Ticks a={E} b={A} color={TEAL} o={vis(f, triEAB)} />
        <Ang V={A} P={E} Q={B} r={48} color={TEAL} w={9} p={ease(f, a108, 14)} />
        <AngLab V={A} P={E} Q={B} r={150} color={TEAL} size={52} o={vis(f, a108)}>108°</AngLab>
        <Ang V={B} P={A} Q={E} r={80} color={TEAL} w={11} p={ease(f, pba, 14)} />
        <AngLab V={B} P={A} Q={E} r={125} color={TEAL} size={52} o={vis(f, pba + 6)}>36°</AngLab>
        <Letters t={t} />
      </Stage>
      <Tag x={1010} y={170} start={sides} color={VIO}>AB = BC</Tag>
      <Tag x={1010} y={260} start={eqAng} color={VIO}>equal angles</Tag>
      <EqSplit x={1010} y={400} size={64} lastColor={OK} parts={[['(180^\\circ - 108^\\circ)', wf(scene, 1, 'one hundred eighty')], ['\\div\\: 2', wf(scene, 1, 'half')], ['= 36^\\circ', th1]]} />
      <Tag x={1010} y={560} start={triEAB} color={TEAL}>EA = AB</Tag>
    </Bg>
  );
};

// ---------- Solution 1, the straight line ----------
const Cross: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = TS;
  const [A, B, C, , E, P] = ['A', 'B', 'C', 'D', 'E', 'P'].map(t);
  const triAPB = wf(scene, 0, 'triangle');
  const e180 = wf(scene, 0, 'one hundred eighty');
  const e108 = wf(scene, 1, 'one hundred eight');
  const line = wf(scene, 2, 'straight line');
  const our = wf(scene, 2, 'our angle');
  const m180 = wf(scene, 2, 'one hundred eighty');
  const rev = wf(scene, 3, 'seventy two');
  const glow = vis(f, line, rev + 40) * (0.65 + 0.35 * Math.sin((f - line) / 5));
  return (
    <Bg>
      <Stage>
        <Tri pts={[A, P, B]} color={YEL} p={ease(f, triAPB, 14)} fo={0.26} w={8} />
        <Pent t={t} />
        <Diags t={t} f={f} />
        <Seg a={B} b={E} color={GREEN} w={15} o={glow} />
        <Dot at={P} color={GREEN} />
        <Ang V={A} P={B} Q={C} r={70} color={YEL} w={11} />
        <AngLab V={A} P={B} Q={C} r={125} color={YEL} size={52} o={1 - ease(f, e108, 8)}>36°</AngLab>
        <Ang V={B} P={A} Q={E} r={70} color={YEL} w={11} />
        <AngLab V={B} P={A} Q={E} r={125} color={YEL} size={52} o={1 - ease(f, e108, 8)}>36°</AngLab>
        <Ang V={P} P={A} Q={B} r={30} color={YEL} w={10} p={ease(f, e108, 14)} o={1 - ease(f, our, 10) * 0.6} />
        <AngLab V={P} P={A} Q={B} r={58} color={YEL} size={48} o={vis(f, e108, our)}>108°</AngLab>
        <Wanted t={t} p={ease(f, our, 14)} label={f >= rev ? '72°' : '?'} color={f >= rev ? OK : GREEN} s={f >= rev ? 1 + 0.2 * Math.max(0, 1 - Math.abs(f - rev - 8) / 10) : 1} />
        <Letters t={t} />
      </Stage>
      <EqSplit x={1010} y={190} size={62} lastColor={OK} parts={[['180^\\circ - 36^\\circ - 36^\\circ', e180], ['= 108^\\circ', e108]]} />
      <Tag x={1010} y={330} start={line} color={GREEN}>B, P, E: one line</Tag>
      <EqSplit x={1010} y={470} size={64} end={rev} parts={[['180^\\circ - 108^\\circ', m180], ['=\\: ?', m180 + 22]]} />
      <EqSplit x={1010} y={470} size={64} color={OK} parts={[['180^\\circ - 108^\\circ = 72^\\circ', rev]]} />
      <ChipRow x={1010} y={740} start={wf(scene, 3, 'degrees')} lit={2} litAt={wf(scene, 3, 'choice')} />
      <Confetti x={1740} y={590} start={lineEnd(scene, 3)} seed={7} />
      <Badge x={1740} y={590} value="72°" start={lineEnd(scene, 3)} />
    </Bg>
  );
};

// ---------- Solution 2: triangle APE (drawn big on the right, so its labels never crowd the pentagon) ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = TS;
  const [A, B, C_, , E, P] = ['A', 'B', 'C', 'D', 'E', 'P'].map(t);
  const big = (p: Pt): Pt => [1070 + (p[0] - 252) * 1.25, 350 + (p[1] - 429) * 1.25];
  const [A2, P2, E2] = [A, P, E].map(big);
  const triAPE = wf(scene, 0, 'triangle');
  const a108 = wf(scene, 1, 'one hundred eight');
  const a36 = wf(scene, 1, 'thirty six');
  const pae = wf(scene, 2, 'seventy two');
  const aep = wf(scene, 2, 'thirty six');
  const l3 = wf(scene, 3, 'one hundred eighty');
  const last = wf(scene, 3, 'seventy two', 1);
  const eq = wf(scene, 4, 'equal sides');
  const done = f >= last;
  return (
    <Bg>
      <Stage>
        <Tri pts={[A, P, E]} color={GREEN} p={ease(f, triAPE, 14)} fo={0.24} w={9} />
        <Pent t={t} />
        <Diags t={t} f={f} />
        <Dot at={P} color={GREEN} />
        <Ang V={A} P={B} Q={E} r={48} color={TEAL} w={9} p={ease(f, a108, 14)} o={1 - ease(f, pae, 10)} />
        <AngLab V={A} P={B} Q={E} r={150} color={TEAL} size={52} o={vis(f, a108, pae)}>108°</AngLab>
        <Ang V={A} P={B} Q={C_} r={70} color={YEL} w={11} o={vis(f, a36, pae)} />
        <AngLab V={A} P={B} Q={C_} r={125} color={YEL} size={52} o={vis(f, a36, pae)}>36°</AngLab>
        <Wanted t={t} p={ease(f, l3 + 50, 14)} label="72°" color={OK} lo={ease(f, last, 8)} r={55} />
        <Letters t={t} />
        {/* the triangle, enlarged */}
        <Tri pts={[A2, P2, E2]} color={GREEN} p={ease(f, triAPE, 16)} fo={0.2} w={9} />
        <Ang V={A2} P={P2} Q={E2} r={45} color={GREEN} w={11} p={ease(f, pae, 14)} />
        <AngLab V={A2} P={P2} Q={E2} r={98} color={GREEN} size={52} o={vis(f, pae)}>72°</AngLab>
        <Ang V={E2} P={A2} Q={P2} r={80} color={TEAL} w={11} p={ease(f, aep, 14)} />
        <AngLab V={E2} P={A2} Q={P2} r={175} color={TEAL} size={52} o={vis(f, aep + 4)}>36°</AngLab>
        <Ang V={P2} P={A2} Q={E2} r={45} color={done ? OK : GREEN} w={11} p={ease(f, l3 + 50, 14)} />
        <AngLab V={P2} P={A2} Q={E2} r={100} color={done ? OK : GREEN} size={52} o={vis(f, l3 + 54)} s={done ? 1 + 0.2 * Math.max(0, 1 - Math.abs(f - last - 8) / 10) : 1}>{done ? '72°' : '?'}</AngLab>
        <Ticks a={E2} b={P2} n={2} color={GREEN} o={vis(f, eq + 20)} />
        <Ticks a={E2} b={A2} n={2} color={GREEN} o={vis(f, eq + 24)} />
        <Lab x={A2[0] - 34} y={A2[1] + 38} size={50} o={ease(f, triAPE, 12)}>A</Lab>
        <Lab x={P2[0] + 40} y={P2[1]} size={50} o={ease(f, triAPE, 12)}>P</Lab>
        <Lab x={E2[0] - 34} y={E2[1] - 34} size={50} o={ease(f, triAPE, 12)}>E</Lab>
      </Stage>
      <EqSplit x={1010} y={120} size={62} parts={[['108^\\circ', a108], ['-\\:36^\\circ', a36], ['= 72^\\circ', pae]]} lastColor={GREEN} />
      <EqSplit x={1010} y={200} size={60} lastColor={OK} parts={[['180^\\circ', l3], ['-\\:72^\\circ', wf(scene, 3, 'minus')], ['-\\:36^\\circ', wf(scene, 3, 'thirty six')], ['= 72^\\circ', last]]} />
      <Tag x={1500} y={330} start={eq} color={GREEN}>equal angles</Tag>
      <TexAt x={1510} y={425} tex="EP = EA" start={wf(scene, 4, 'exactly')} size={66} color={GREEN} />
    </Bg>
  );
};

// ---------- traps ----------
const TrapChip: React.FC<{ letter: string; value: string; start: number; end?: number }> = ({ letter, value, start, end }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end);
  return (
    <div style={{ position: 'absolute', left: 130, top: 330, width: 250, boxSizing: 'border-box', textAlign: 'center', background: C.card, border: `8px solid ${RED}`, borderRadius: 28, padding: '10px 0', opacity: o, transform: `translateY(${(1 - o) * 16}px)` }}>
      <div style={{ fontSize: 48, fontWeight: 800, color: C.muted }}>Choice {letter}</div>
      <div style={{ fontSize: 104, fontWeight: 900, color: RED, lineHeight: 1.1 }}>{value}</div>
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = TT;
  const [A, B, C_, , E, P] = ['A', 'B', 'C', 'D', 'E', 'P'].map(t);
  const L = (i: number) => at(scene, i, 0);
  const s = (i: number, p: string, nth = 0, off = 0) => wf(scene, i, p, nth, off);
  // L0 A, L1 E, L2-3 D, L4-5 B
  const bis: Pt = [A[0] + 330 * Math.cos(ang(A, E) + sweep(A, E, B).d / 2), A[1] + 330 * Math.sin(ang(A, E) + sweep(A, E, B).d / 2)];
  const cut = s(5, 'thirty six');
  const half = s(4, 'cut'); // the wrong cut stays up until the real one is drawn
  const real = s(5, 'they');
  return (
    <Bg>
      <TrapChip letter="A" value="36" start={s(0, 'choice')} end={L(1)} />
      <TrapChip letter="E" value="108" start={s(1, 'choice')} end={L(2)} />
      <TrapChip letter="D" value="90" start={s(2, 'choice')} end={L(4)} />
      <TrapChip letter="B" value="54" start={s(4, 'choice')} />
      <Stage>
        <Tri pts={[A, P, B]} color={YEL} p={1} o={vis(f, s(3, 'triangle'), L(4))} fo={0.22} w={8} />
        <Pent t={t} o={0.9} />
        <Diags t={t} f={f} o={1 - 0.8 * vis(f, half, real)} />
        <Dot at={P} color={GREEN} />
        {/* A: 36 is at A, not at P */}
        <Ang V={A} P={B} Q={C_} r={70} color={RED} w={12} o={vis(f, s(0, 'angle p a b'), L(1))} />
        <AngLab V={A} P={B} Q={C_} r={125} color={RED} size={52} o={vis(f, s(0, 'angle p a b'), L(1))}>36°</AngLab>
        <Wanted t={t} o={vis(f, s(0, 'but'), L(1)) } />
        {/* E: 108 is APB, next door */}
        <Ang V={P} P={A} Q={B} r={30} color={RED} w={10} o={vis(f, s(1, 'angle a p b'), s(1, 'check'))} />
        <AngLab V={P} P={A} Q={B} r={58} color={RED} size={48} o={vis(f, s(1, 'angle a p b'), s(1, 'check'))}>108°</AngLab>
        <Wanted t={t} o={vis(f, s(1, 'check'), L(2))} />
        {/* D: right angle */}
        <Wanted t={t} label="90°" color={RED} o={vis(f, s(2, 'right angle'), L(3))} />
        <Ang V={P} P={A} Q={B} r={28} color={RED} w={10} o={vis(f, s(3, 'triangle'), L(4))} />
        <AngLab V={P} P={A} Q={B} r={52} color={RED} size={48} o={vis(f, s(3, 'triangle'), L(4))}>90°</AngLab>
        <Ang V={A} P={B} Q={C_} r={50} color={YEL} w={11} o={vis(f, s(3, 'triangle'), L(4))} />
        <AngLab V={A} P={B} Q={C_} r={100} color={YEL} size={52} o={vis(f, s(3, 'triangle'), L(4))}>36°</AngLab>
        <Ang V={B} P={A} Q={E} r={50} color={YEL} w={11} o={vis(f, s(3, 'triangle'), L(4))} />
        <AngLab V={B} P={A} Q={E} r={100} color={YEL} size={52} o={vis(f, s(3, 'triangle'), L(4))}>36°</AngLab>
        {/* B: half of a corner */}
        <Ang V={A} P={B} Q={E} r={85} color={YEL} w={10} o={vis(f, s(4, 'you cut'), half + 20)} />
        <Seg a={A} b={bis} color={RED} w={9} dash="16 14" o={vis(f, half + 10, real)} />
        <Ang V={A} P={B} Q={bis} r={105} color={RED} w={10} o={vis(f, half + 10, real)} />
        <Ang V={A} P={bis} Q={E} r={105} color={RED} w={10} o={vis(f, half + 10, real)} />
        <Lab x={A[0] + 164} y={A[1] - 60} color={RED} o={vis(f, s(4, 'half'), real)}>54°</Lab>
        <Lab x={A[0] + 27} y={A[1] - 168} color={RED} o={vis(f, s(4, 'half'), real)}>54°</Lab>
        {/* L5: the real cut, 36 | 72 */}
        <Ang V={A} P={B} Q={C_} r={85} color={GREEN} w={12} o={vis(f, s(5, 'cut'))} />
        <Ang V={A} P={C_} Q={E} r={85} color={VIO} w={12} o={vis(f, s(5, 'cut'))} />
        <AngLab V={A} P={B} Q={C_} r={170} color={GREEN} size={52} o={vis(f, cut)}>36°</AngLab>
        <AngLab V={A} P={C_} Q={E} r={140} color={VIO} size={52} o={vis(f, s(5, 'seventy two'))}>72°</AngLab>
        <Letters t={t} />
      </Stage>
      <Tag x={430} y={200} start={s(0, 'real')} end={L(1)} color={RED}>wrong corner</Tag>
      <Tag x={430} y={200} start={s(1, 'right next')} end={L(2)} color={RED}>next door</Tag>
      <Tag x={430} y={200} start={s(2, 'right angle')} end={L(3)} color={RED}>right angle?</Tag>
      <EqSplit x={430} y={190} size={56} end={L(4)} parts={[['90^\\circ + 36^\\circ + 36^\\circ', s(3, 'triangle')], ['= 162^\\circ', s(3, 'one hundred sixty two')]]} color={RED} />
      <TexAt x={430} y={290} tex="162^\circ \ne 180^\circ" start={s(3, 'one hundred sixty two', 0, 14)} end={L(4)} size={56} color={RED} />
      <EqSplit x={430} y={190} size={56} end={real} parts={[['108^\\circ \\div 2', half + 10], ['= 54^\\circ', s(4, 'half')]]} color={RED} />
      <TexAt x={430} y={190} tex="108^\circ = 36^\circ + 72^\circ" start={cut} size={56} color={INK} />
    </Bg>
  );
};

// ---------- variant: a regular hexagon ----------
const HEX = ['A', 'B', 'C', 'D', 'E', 'F'];
const HOFF: Record<string, Pt> = { A: [-36, 38], B: [36, 38], C: [52, 4], D: [36, -40], E: [-36, -40], F: [-52, 4], P: [0, -44] };
const HexFig: React.FC<{ h: Tf; f: number; ink?: boolean; p?: number; sp?: number; s1?: number; s2?: number; o?: number }> = ({ h, f, p = 1, s1 = 0, s2 = 0, o = 1 }) => (
  <>
    <Poly pts={HEX.map(h)} progress={p} color={INK} width={8} fill="#cfd6e6" fillOpacity={0.35} opacity={o} />
    <Seg a={h('A')} b={h('C')} color={INK} w={7} p={ease(f, s1, 14)} />
    <Seg a={h('B')} b={h('F')} color={INK} w={7} p={ease(f, s2, 14)} />
  </>
);
const HexLetters: React.FC<{ h: Tf; skipP?: boolean }> = ({ h, skipP }) => (
  <>
    {[...HEX, 'P'].map((n) => (n === 'P' && skipP ? null : <Lab key={n} x={h(n)[0] + HOFF[n][0]} y={h(n)[1] + HOFF[n][1]} size={50}>{n}</Lab>))}
  </>
);
const VCard: React.FC = () => (
  <Card x={80} y={160} w={940} start={0} style={{ fontSize: 56, fontWeight: 600, lineHeight: 1.32, padding: '26px 38px' }}>
    ABCDEF is a regular hexagon. Diagonals AC and BF cross at P. What is angle APF, in degrees?
  </Card>
);
const HV = mkHex(1440, 520, 240);

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const h = HV;
  const dg = wf(scene, 0, 'diagonals');
  return (
    <Bg>
      <VCard />
      <Stage>
        <HexFig h={h} f={f} p={ease(f, wf(scene, 0, 'regular'), 24)} s1={dg} s2={dg + 12} />
        <Dot at={h('P')} color={GREEN} o={vis(f, wf(scene, 0, 'cross'))} />
        <Ang V={h('P')} P={h('A')} Q={h('F')} r={60} color={GREEN} w={12} p={ease(f, wf(scene, 1, 'angle'), 14)} />
        <AngLab V={h('P')} P={h('A')} Q={h('F')} r={115} color={GREEN} size={60} o={vis(f, wf(scene, 1, 'angle', 0, 4))}>?</AngLab>
        <HexLetters h={h} skipP={f < wf(scene, 0, 'cross')} />
      </Stage>
      <Say x={100} y={690} start={wf(scene, 1, 'angle')}>{NOTE}</Say>
    </Bg>
  );
};

const Try2: SceneComponent = ({ scene }) => {
  const h = HV;
  return (
    <Bg>
      <VCard />
      <Stage>
        <HexFig h={h} f={999} s1={0} s2={0} />
        <Dot at={h('P')} color={GREEN} />
        <Ang V={h('P')} P={h('A')} Q={h('F')} r={60} color={GREEN} w={12} />
        <AngLab V={h('P')} P={h('A')} Q={h('F')} r={115} color={GREEN} size={60}>?</AngLab>
        <HexLetters h={h} />
      </Stage>
      <div style={{ position: 'absolute', inset: 0, transform: 'scale(0.62)', transformOrigin: '880px 710px' }}>
        <Countdown scene={scene} seconds={5} x={880} y={710} tick={TICK} label={<></>} />
      </div>
      <Say x={100} y={590} size={64} color={INK}>Pause &amp; try it!</Say>
      <Say x={100} y={690}>{NOTE}</Say>
    </Bg>
  );
};

const VAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const h = mkHex(560, 470, 300);
  const [A, B, C, D, E, F, P] = [...HEX, 'P'].map(h);
  const four = wf(scene, 0, 'four triangles');
  const e720 = wf(scene, 0, 'seven hundred twenty');
  const six = wf(scene, 1, 'six equal');
  const e120 = wf(scene, 1, 'one hundred twenty');
  const l2 = at(scene, 2, 0);
  const t1 = wf(scene, 2, 'thirty', 0);
  const t2 = wf(scene, 2, 'thirty', 1);
  const l3 = wf(scene, 3, 'one hundred eighty');
  const a120 = wf(scene, 3, 'one hundred twenty');
  const next = wf(scene, 3, 'next door');
  const sixty = wf(scene, 4, 'sixty');
  const ang120 = wf(scene, 3, 'angle');
  const tris: [Pt, Pt, Pt, string][] = [[A, B, C, 'rgba(12,194,129,0.22)'], [A, C, D, 'rgba(123,97,255,0.2)'], [A, D, E, 'rgba(245,159,10,0.24)'], [A, E, F, 'rgba(18,165,181,0.22)']];
  return (
    <Bg>
      <Stage>
        {tris.map((q, i) => <path key={i} d={`M${q[0].join(' ')} L${q[1].join(' ')} L${q[2].join(' ')} Z`} fill={q[3]} opacity={ease(f, four + i * 12, 10) * (1 - ease(f, l2, 10))} />)}
        <Poly pts={HEX.map(h)} color={INK} width={8} fill="#cfd6e6" fillOpacity={0.3} />
        <Seg a={A} b={C} color={INK} w={7} />
        <Seg a={A} b={D} color={INK} w={7} o={1 - ease(f, l2, 10)} />
        <Seg a={A} b={E} color={INK} w={7} o={1 - ease(f, l2, 10)} />
        <Seg a={B} b={F} color={INK} w={7} p={ease(f, l2, 14)} />
        <Tri pts={[A, B, C]} color={VIO} o={vis(f, l2 + 4)} fo={0.2} w={8} />
        <Tri pts={[F, A, B]} color={TEAL} o={vis(f, t2 - 20)} fo={0.2} w={8} />
        <Tri pts={[A, P, B]} color={YEL} o={vis(f, l3)} fo={0.26} w={8} />
        <Ang V={B} P={A} Q={C} r={65} color={INK} w={9} o={vis(f, e120 - 12, l2)} />
        <AngLab V={B} P={A} Q={C} r={125} color={INK} size={52} o={vis(f, e120, l2)}>120°</AngLab>
        <Ang V={A} P={B} Q={C} r={46} color={VIO} w={10} p={ease(f, t1, 12)} o={vis(f, t1)} />
        <Ang V={C} P={B} Q={A} r={46} color={VIO} w={10} p={ease(f, t1, 12)} o={vis(f, t1)} />
        <AngLab V={A} P={B} Q={C} r={104} color={VIO} size={48} o={vis(f, t1, ang120)}>30°</AngLab>
        <AngLab V={C} P={B} Q={A} r={172} color={VIO} size={48} o={vis(f, t1)}>30°</AngLab>
        <Ang V={F} P={A} Q={B} r={46} color={TEAL} w={10} p={ease(f, t2, 12)} o={vis(f, t2)} />
        <Ang V={B} P={A} Q={F} r={46} color={TEAL} w={10} p={ease(f, t2, 12)} o={vis(f, t2)} />
        <AngLab V={F} P={A} Q={B} r={172} color={TEAL} size={48} o={vis(f, t2, next)}>30°</AngLab>
        <AngLab V={B} P={A} Q={F} r={104} color={TEAL} size={48} o={vis(f, t2 + 4, ang120)}>30°</AngLab>
        <Dot at={P} color={GREEN} o={vis(f, l2 + 20)} />
        <Ang V={P} P={A} Q={B} r={35} color={YEL} w={10} p={ease(f, a120, 12)} o={vis(f, a120)} />
        <AngLab V={P} P={A} Q={B} r={62} color={YEL} size={48} o={vis(f, a120, sixty)}>120°</AngLab>
        <Ang V={P} P={A} Q={F} r={50} color={GREEN} w={12} p={ease(f, next, 14)} />
        <AngLab V={P} P={A} Q={F} r={110} color={f >= sixty ? OK : GREEN} size={54} o={vis(f, next + 4)} s={f >= sixty ? 1 + 0.2 * Math.max(0, 1 - Math.abs(f - sixty - 8) / 10) : 1}>{f >= sixty ? '60°' : '?'}</AngLab>
        <HexLetters h={h} skipP={f < l2 + 20} />
      </Stage>
      <EqSplit x={1010} y={170} size={64} parts={[['4 \\times 180^\\circ', four], ['= 720^\\circ', e720]]} />
      <EqSplit x={1010} y={290} size={64} lastColor={OK} parts={[['720^\\circ \\div 6', six], ['= 120^\\circ', e120]]} />
      <EqSplit x={1010} y={470} size={60} lastColor={OK} parts={[['180^\\circ - 30^\\circ - 30^\\circ', l3], ['= 120^\\circ', a120]]} />
      <EqSplit x={1010} y={590} size={64} lastColor={OK} parts={[['180^\\circ - 120^\\circ', next], ['= 60^\\circ', sixty]]} />
      <Confetti x={1700} y={800} start={lineEnd(scene, 4)} seed={11} />
      <Badge x={1700} y={800} value="60°" start={lineEnd(scene, 4)} />
    </Bg>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = mk(480, 490, 3.0);
  const [A, B, C, D, E] = PENT.map(t);
  const star: [Pt, Pt][] = [[A, C], [B, D], [C, E], [D, A], [E, B]];
  const five = wf(scene, 1, 'five diagonals');
  const sw = wf(scene, 1, 'star');
  const c1 = wf(scene, 0, 'equal sides');
  const c2 = wf(scene, 0, 'equal angles');
  const c3 = wf(scene, 0, 'straight line');
  const chip = (txt: string, s: number, col: string, y: number) => <Tag x={960} y={y} start={s} color={col}>{txt}</Tag>;
  return (
    <Bg>
      <Stage>
        <Pent t={t} />
        {star.map(([p, q], i) => <Seg key={i} a={p} b={q} color={f >= sw ? YEL : INK} w={f >= sw ? 10 : 7} p={ease(f, five + i * 8, 12)} />)}
        <Letters t={t} skip="P" />
      </Stage>
      {chip('equal sides', c1, VIO, 190)}
      {chip('equal angles', c2, GREEN, 310)}
      {chip('straight line: angle next door', c3, TEAL, 430)}
      <SignOff start={scene.lines[1].from + scene.lines[1].frames - 6} text="A star is waiting!" />
    </Bg>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-corner': Corner,
  'sol1-iso': Iso,
  'sol1-cross': Cross,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null);

// ---------- thumbnail: "Where lines meet" with the pentagon, the crossing and a red "?" arc ----------
export const Thumb: React.FC = () => {
  const t = mk(350, 330, 2.85);
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Where', 'lines', <span key="h" style={{ color: RED }}>meet?</span>]}>
      <svg viewBox="0 0 700 640" style={{ width: '100%', height: '100%' }}>
        <Pent t={t} w={10} />
        <Diags t={t} f={999} w={10} />
        <Dot at={t('P')} color={GREEN} r={14} />
        <Ang V={t('P')} P={t('A')} Q={t('E')} r={62} color={RED} w={15} />
        <AngLab V={t('P')} P={t('A')} Q={t('E')} r={118} color={RED} size={72}>?</AngLab>
        <Letters t={t} />
      </svg>
    </ThumbFrame>
  );
};
