import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-24-quarter-circle-two-halves';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const MET = '#8d9ab3';
const GREY = '#d9d9d9';
const INK = '#333333';

// ---------- word timing (words.json: frame of every spoken word, relative to its line's start) ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];
const toks = (p: string) => p.toLowerCase().split(/\s+/).filter(Boolean);
/** Scene-relative frame of a spoken phrase in line i (`skip` = word offset inside the phrase, `nth` = which occurrence). */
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
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};
const pulse = (f: number, s: number, d = 26) => Math.sin(Math.PI * Math.min(1, Math.max(0, (f - s) / d)));

const gc = (s: string | number) => T`\textcolor{#0cc281}{${s}}`;
void gc;

// ---------- building blocks ----------
type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame (a total shows only when said). Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 58, center = false, color = INK, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 12, alignItems: 'baseline', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size, fontWeight: 800, color: INK }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

/** One KaTeX row whose text changes at given frames (hard swap, e.g. a row that gets cancelled). */
const Steps: React.FC<{ x: number; y: number; steps: [number, string][]; size?: number; color?: string; end?: number }> = ({ x, y, steps, size = 58, color = INK, end = INF }) => {
  const f = useCurrentFrame();
  if (f < steps[0][0] || f >= end) return null;
  let cur = steps[0];
  for (const s of steps) if (f >= s[0]) cur = s;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: ease(f, steps[0][0], 8) * (1 - ease(f, end - 7, 7)), transform: `translateY(${(1 - ease(f, steps[0][0], 10)) * 14}px)` }}>
      <Tex tex={cur[1]} size={size} color={color} />
    </div>
  );
};

/** Pill / chip that pops in. */
const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 52, center = false, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '6px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

/** Free text label anchored by (ax, ay) percent of its own box. */
const PL: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; ax?: number; ay?: number; scaleIn?: boolean; pill?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = INK, weight = 900, ax = 50, ay = 50, scaleIn = false, pill = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const sc = scaleIn ? 1 + 0.25 * (1 - ease(f, start, 12)) : 1;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(${-ax}%, ${-ay}%) scale(${sc})`, whiteSpace: 'nowrap', lineHeight: pill ? 1.15 : 1, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)),
      ...(pill && { background: 'rgba(255,255,255,0.94)', border: `3px solid ${color}`, borderRadius: 16, padding: '4px 14px' }) }}>{children}</div>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start?: number; end?: number; color?: string }> = ({ x, y, w, h, start = 0, end = INF, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

/** A line drawn from a to b (px) between start and start+dur. */
const Seg: React.FC<{ a: [number, number]; b: [number, number]; start: number; end?: number; dur?: number; color: string; w?: number; dash?: string; opacity?: number }> = ({ a, b, start, end = INF, dur = 14, color, w = 8, dash, opacity = 1 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, dur);
  return <line x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * p} y2={a[1] + (b[1] - a[1]) * p} stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash} opacity={opacity * (1 - ease(f, end - 7, 7))} />;
};
const Dot: React.FC<{ p: [number, number]; start: number; end?: number; color: string; r?: number }> = ({ p, start, end = INF, color, r = 13 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <circle cx={p[0]} cy={p[1]} r={r * Math.min(1.2, pop(f, start))} fill={color} stroke="#fff" strokeWidth={3} opacity={1 - ease(f, end - 7, 7)} />;
};
const Ring: React.FC<{ p: [number, number]; start: number; end?: number; color?: string }> = ({ p, start, end = INF, color = AMB }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const k = 0.5 + 0.5 * Math.sin((f - start) / 4);
  return <circle cx={p[0]} cy={p[1]} r={22 + 6 * k} fill="none" stroke={color} strokeWidth={8} opacity={ease(f, start, 6) * (1 - ease(f, end - 7, 7)) * (0.55 + 0.45 * k)} />;
};
const Arrow: React.FC<{ a: [number, number]; b: [number, number]; start: number; color: string; end?: number }> = ({ a, b, start, color, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, 12);
  const dx = b[0] - a[0], dy = b[1] - a[1];
  const L = Math.hypot(dx, dy);
  const ux = dx / L, uy = dy / L;
  const e: [number, number] = [a[0] + dx * p, a[1] + dy * p];
  return (
    <g stroke={color} fill={color} strokeWidth={9} strokeLinecap="round" opacity={1 - ease(f, end - 7, 7)}>
      <line x1={a[0]} y1={a[1]} x2={e[0] - ux * 16} y2={e[1] - uy * 16} />
      <polygon stroke="none" points={`${e[0]},${e[1]} ${e[0] - ux * 30 - uy * 16},${e[1] - uy * 30 + ux * 16} ${e[0] - ux * 30 + uy * 16},${e[1] - uy * 30 - ux * 16}`} />
    </g>
  );
};


// ---------- the figure: a quarter circle of radius R with a half circle on each straight edge ----------
type G = { ox: number; oy: number; s: number; R: number };
const mk = (ox: number, oy: number, s: number, R = 12): G => ({ ox, oy, s, R });
const P = (g: G, x: number, y: number): [number, number] => [g.ox + g.s * x, g.oy - g.s * y];
const J = (p: [number, number]) => `${p[0]} ${p[1]}`;
const shapes = (g: G) => {
  const R = g.R, h = R / 2, rr = h * g.s, RR = R * g.s;
  const O = J(P(g, 0, 0)), Pp = J(P(g, h, h));
  const a = R / Math.SQRT2;
  return {
    Q: `M${O} L${J(P(g, R, 0))} A${RR} ${RR} 0 0 0 ${J(P(g, 0, R))} Z`,
    H1: `M${O} A${rr} ${rr} 0 0 1 ${J(P(g, R, 0))} Z`, // lower half circle, bulging up
    H2: `M${O} A${rr} ${rr} 0 0 0 ${J(P(g, 0, R))} Z`, // left half circle, bulging right
    SA: `M${O} A${rr} ${rr} 0 0 1 ${Pp} Z`, // leaf slice between chord OP and the lower half circle's arc
    SB: `M${O} A${rr} ${rr} 0 0 0 ${Pp} Z`, // leaf slice between chord OP and the left half circle's arc
    SEC: `M${J(P(g, h, 0))} L${O} A${rr} ${rr} 0 0 1 ${Pp} Z`, // quarter of the lower half circle's full circle, centre (h, 0)
    TRI: `M${J(P(g, h, 0))} L${O} L${Pp} Z`,
    OQ1: `M${J(P(g, h, 0))} L${J(P(g, R, 0))} A${rr} ${rr} 0 0 0 ${Pp} Z`, // quarter of the lower circle outside the square
    OQ2: `M${J(P(g, 0, h))} L${J(P(g, 0, R))} A${rr} ${rr} 0 0 1 ${Pp} Z`,
    SQ: `M${O} L${J(P(g, h, 0))} L${Pp} L${J(P(g, 0, h))} Z`,
    LOW: `M${O} L${J(P(g, h, 0))} L${Pp} Z`,
    UP: `M${O} L${Pp} L${J(P(g, 0, h))} Z`,
    LEFT: `M${O} A${rr} ${rr} 0 0 1 ${Pp} L${J(P(g, 0, h))} Z`, // the square minus the quarter disc centred (h, 0)
    HALFQ: `M${O} L${J(P(g, a, a))} A${RR} ${RR} 0 0 0 ${J(P(g, 0, R))} Z`, // the half of the quarter circle above the line y = x
    DISC: `M${J(P(g, h, 0))} m${-rr} 0 a${rr} ${rr} 0 1 0 ${2 * rr} 0 a${rr} ${rr} 0 1 0 ${-2 * rr} 0 Z`,
  };
};
type FigP = { g: G; id: string; draw?: number; grow?: number; gr?: number; glow?: number; glowColor?: string; hl?: number; leaf?: number; bare?: boolean; children?: React.ReactNode };
const Fig: React.FC<FigP> = ({ g, id, draw = 1, grow = 1, gr = 1, glow = 0, glowColor = AMB, hl = 0, leaf = 0, bare = false, children }) => {
  const d = shapes(g);
  const Wrap: React.FC<{ children: React.ReactNode }> = ({ children: k }) => (bare ? <g>{k}</g> : <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>{k}</svg>);
  const c1 = P(g, g.R / 2, 0), c2 = P(g, 0, g.R / 2);
  const half = (c: [number, number]) => `translate(${c[0]} ${c[1]}) scale(${Math.max(0.001, grow)}) translate(${-c[0]} ${-c[1]})`;
  return (
    <Wrap>
      <defs>
        <mask id={`mk${id}`} maskUnits="userSpaceOnUse" x={0} y={0} width={1920} height={1080}>
          <path d={d.Q} fill="#fff" />
          <path d={d.H1} fill="#000" />
          <path d={d.H2} fill="#000" />
        </mask>
        <clipPath id={`cp${id}`}><path d={d.H1} /></clipPath>
      </defs>
      <path d={d.Q} fill="#fff" opacity={Math.min(1, draw * 2)} />
      <path d={d.Q} fill={GREY} opacity={gr} />
      <g transform={half(c1)} opacity={grow > 0 ? 1 : 0}><path d={d.H1} fill="#fff" /></g>
      <g transform={half(c2)} opacity={grow > 0 ? 1 : 0}><path d={d.H2} fill="#fff" /></g>
      {leaf > 0 && <path d={d.H2} fill={GRN} opacity={leaf} clipPath={`url(#cp${id})`} />}
      {glow > 0 && <rect x={0} y={0} width={1920} height={1080} fill={glowColor} opacity={glow * 0.55} mask={`url(#mk${id})`} />}
      <path d={d.Q} fill="none" stroke={INK} strokeWidth={5} strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - draw} />
      <g transform={half(c1)}><path d={d.H1} fill="none" stroke={INK} strokeWidth={5} strokeLinejoin="round" /></g>
      <g transform={half(c2)}><path d={d.H2} fill="none" stroke={INK} strokeWidth={5} strokeLinejoin="round" /></g>
      {hl > 0 && (
        <g fill="none" stroke={AMB} strokeWidth={14} strokeLinejoin="round" opacity={hl * 0.8}>
          <path d={d.H1} />
          <path d={d.H2} />
        </g>
      )}
      {children}
    </Wrap>
  );
};
/** A shape layer fading in at `start` (and out at `end`). */
const Lay: React.FC<{ d: string; start: number; end?: number; fill?: string; op?: number; stroke?: string; sw?: number; dash?: string }> = ({ d, start, end = INF, fill = 'none', op = 0.4, stroke, sw = 7, dash }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <path d={d} fill={fill} fillOpacity={op} stroke={stroke} strokeWidth={stroke ? sw : 0} strokeDasharray={dash} strokeLinejoin="round" opacity={ease(f, start, 10) * (1 - ease(f, end - 7, 7))} />;
};

/** Bottom edge dimension (under it) and the corner label O. */
const Dim: React.FC<{ g: G; lab: string; start: number; end?: number; size?: number }> = ({ g, lab, start, end = INF, size = 52 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const x0 = g.ox, x1 = g.ox + g.R * g.s, y = g.oy + 18;
  const o = ease(f, start, 8) * (1 - ease(f, end - 7, 7));
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: o }}>
        <g stroke={MET} strokeWidth={4} strokeLinecap="round">
          <line x1={x0} y1={y} x2={x1} y2={y} />
          <line x1={x0} y1={y - 10} x2={x0} y2={y + 10} />
          <line x1={x1} y1={y - 10} x2={x1} y2={y + 10} />
        </g>
      </svg>
      <PL x={(x0 + x1) / 2} y={y + 8} ay={0} start={start} end={end} size={size} color={MET}>{lab}</PL>
    </>
  );
};
const OLab: React.FC<{ g: G; start: number; size?: number }> = ({ g, start, size = 56 }) => (
  <PL x={g.ox - 14} y={g.oy + 6} ax={100} ay={0} start={start} size={size} color={INK}>O</PL>
);

// ---------- question card and the five choice chips ----------
const CHOICE_TEX = [T`36 - 9\pi`, T`9\pi - 18`, T`18\pi - 36`, T`36\pi - 72`, T`18\pi`];
const QCard: React.FC<{ x: number; y: number; w: number; m1?: number; m2?: number; m3?: number }> = ({ x, y, w, m1 = INF, m2 = INF, m3 = INF }) => {
  const f = useCurrentFrame();
  const mkk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 32px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 700, lineHeight: 1.35, opacity: ease(f, 0, 8), transform: `translateY(${(1 - ease(f, 0, 12)) * 24}px)` }}>
      A quarter circle has center O and {mkk(m1, 'radius 12')}. {mkk(m2, 'Half circles are drawn inside it, one on each straight edge')}. What is the {mkk(m3, 'area of the shaded region')}?
    </div>
  );
};
const CHH = 70;
const Choices: React.FC<{ x: number; y: number; cols: number; cw?: number; pulses?: number[]; greenAt?: number }> = ({ x, y, cols, cw = 316, pulses = [], greenAt = INF }) => {
  const f = useCurrentFrame();
  return (
    <>
      {CHOICE_TEX.map((c, i) => {
        const col = i % cols, row = Math.floor(i / cols);
        const p = pulses[i] === undefined ? 0 : pulse(f, pulses[i]);
        const green = i === 2 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ position: 'absolute', left: x + col * (cw + 16), top: y + row * (CHH + 12), width: cw, height: CHH, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: green ? 8 : 12, whiteSpace: 'nowrap',
            background: green ? OK : C.card, color: green ? '#fff' : INK, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, fontSize: 48, fontWeight: 800,
            boxShadow: '0 4px 14px rgba(30,40,80,0.08)', opacity: ease(f, i * 2, 8), transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})`, overflow: 'visible' }}>
            <span style={{ color: green ? '#fff' : VIO, fontWeight: 900 }}>{'ABCDE'[i]}</span>
            <Tex tex={c} size={48} color={green ? '#fff' : INK} />
            {green && <div style={{ position: 'absolute', right: -22, top: -26, width: 56, height: 56, borderRadius: 28, background: OK, color: '#fff', border: '3px solid #fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, lineHeight: 1 }}>✓</div>}
          </div>
        );
      })}
    </>
  );
};

const GQ = mk(260, 770, 50); // intro + question
const GS = mk(130, 770, 36); // solutions
const PX = 640; // solution panel x

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const left = wf(scene, 0, 'left');
  return (
    <>
      <Fig g={GQ} id="i" draw={ease(f, 0, 26)} grow={ease(f, 22, 34)} gr={ease(f, 58, 22)} glow={pulse(f, left, 40)} />
      <Chip x={1000} y={380} start={left} color={VIO} size={64}>Area left over = ?</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const pulses = [wf(scene, 4, 'a'), wf(scene, 4, 'b'), wf(scene, 5, 'c'), wf(scene, 5, 'd'), wf(scene, 5, 'e')];
  const halves = wf(scene, 2, 'half');
  const shaded = wf(scene, 3, 'shaded');
  return (
    <>
      <Fig g={GQ} id="q" hl={pulse(f, halves, 60)} glow={pulse(f, shaded, 50)} />
      <OLab g={GQ} start={wf(scene, 1, 'o')} />
      <Dim g={GQ} lab="12" start={wf(scene, 1, 'twelve')} />
      <QCard x={1000} y={125} w={880} m1={wf(scene, 1, 'radius')} m2={halves} m3={wf(scene, 3, 'area')} />
      <Choices x={1000} y={560} cols={2} cw={428} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const GA = mk(110, 770, 26);
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sh = wf(scene, 0, 'shaded');
  const out = wf(scene, 0, 'outside');
  const wide = wf(scene, 1, 'twelve');
  const rad = wf(scene, 1, 'radius');
  const r1 = P(GA, 6, 0), r1e = P(GA, 12, 0), r2 = P(GA, 0, 6), r2e = P(GA, 0, 0);
  const l1 = P(GA, 9, 1.9), l2 = P(GA, 1.9, 3);
  return (
    <>
      <QCard x={60} y={126} w={1800} />
      <Choices x={60} y={360} cols={5} />
      <Fig g={GA} id="a" glow={pulse(f, sh, 50)} hl={pulse(f, out, 60)}>
        <Seg a={r1} b={r1e} start={rad} color={GRN} w={9} />
        <Seg a={r2} b={r2e} start={rad} color={GRN} w={9} />
      </Fig>
      <OLab g={GA} start={0} size={52} />
      <Dim g={GA} lab="12" start={0} />
      <PL x={l1[0]} y={l1[1]} pill start={rad} size={52} color={GRN}>6</PL>
      <PL x={l2[0]} y={l2[1]} pill start={rad} size={52} color={GRN}>6</PL>
      <Chip x={600} y={500} start={sh} color={AMB} size={52}>shaded = outside both half circles</Chip>
      <EqSplit x={600} y={640} parts={[[T`12 \div 2`, wide], [T`= 6`, wf(scene, 1, 'six')]]} lastColor={GRN} />
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => {
  const g = mk(1090, 560, 22);
  return (
    <>
      <QCard x={60} y={125} w={980} />
      <Choices x={60} y={470} cols={2} cw={470} />
      <Fig g={g} id="p" />
      <OLab g={g} start={0} size={52} />
      <Dim g={g} lab="12" start={0} />
      <Countdown scene={scene} seconds={5} x={1640} y={560} tick={TICK} />
    </>
  );
};

// ---------- solution 1 ----------
const Areas: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = GS;
  const q36 = wf(scene, 1, 'thirty-six');
  const e18 = wf(scene, 2, 'eighteen');
  const lbl1 = P(g, 9.2, 2.3), lbl2 = P(g, 2.3, 9.2), lblq = P(g, 5, 13.3);
  const two = wf(scene, 3, 'two');
  return (
    <>
      <Fig g={g} id="s1" hl={pulse(f, two, 60)}>
        <path d={shapes(g).Q} fill={VIO} fillOpacity={0.25} stroke={VIO} strokeWidth={14} strokeLinejoin="round" opacity={pulse(f, wf(scene, 3, 'whole'), 50)} />
      </Fig>
      <OLab g={g} start={0} size={52} />
      <Dim g={g} lab="12" start={0} />
      <PL x={lblq[0]} y={lblq[1]} start={q36} size={52} color={INK}><Tex tex={T`\text{whole} = 36\pi`} size={52} /></PL>
      <PL x={lbl1[0]} y={lbl1[1]} start={e18} size={56} color={INK}><Tex tex={T`18\pi`} size={56} /></PL>
      <PL x={lbl2[0]} y={lbl2[1]} start={e18} size={56} color={INK}><Tex tex={T`18\pi`} size={56} /></PL>
      <EqSplit x={PX} y={125} parts={[[T`\pi \cdot 12^2`, wf(scene, 0, 'twelve')], [T`= 144\pi`, wf(scene, 0, 'one')]]} />
      <EqSplit x={PX} y={225} parts={[[T`144\pi \div 4`, wf(scene, 1, 'fourth')], [T`= 36\pi`, q36]]} />
      <EqSplit x={PX} y={355} parts={[[T`\pi \cdot 6^2`, wf(scene, 2, 'six')], [T`= 36\pi`, wf(scene, 2, 'thirty-six')]]} />
      <EqSplit x={PX} y={455} parts={[[T`36\pi \div 2`, wf(scene, 2, 'each')], [T`= 18\pi`, e18]]} />
      <EqSplit x={PX} y={585} parts={[[T`18\pi + 18\pi`, two], [T`= 36\pi`, wf(scene, 3, 'thirty-six')]]} lastColor={GRN} />
      <Chip x={PX} y={700} start={wf(scene, 3, 'same')} color={VIO} size={52}>= the whole quarter circle!</Chip>
    </>
  );
};

const Swap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = GS;
  const leaf = wf(scene, 0, 'leaf');
  const waste = wf(scene, 1, 'waste');
  const unc = wf(scene, 1, 'uncovered');
  const exact = wf(scene, 2, 'exactly');
  const c = P(g, 3, 3);
  return (
    <>
      <Fig g={g} id="s2" leaf={ease(f, leaf, 12)} glow={pulse(f, unc, 40) * 0.9 + pulse(f, exact, 40) * 0.9} />
      <OLab g={g} start={0} size={52} />
      <Dim g={g} lab="12" start={0} />
      <PL x={c[0]} y={c[1]} pill start={wf(scene, 0, 'counted')} size={52} color={GRN}>×2</PL>
      <Chip x={PX} y={150} start={leaf} color={GRN} size={56}>leaf = the overlap</Chip>
      <PL x={PX} y={290} ax={0} start={waste} size={56} color={GRN}>overlap: wasted</PL>
      <PL x={PX} y={390} ax={0} start={unc} size={56} color={MET}>gray: left uncovered</PL>
      <Chip x={PX} y={540} start={exact} color={VIO} size={60}>gray area = leaf area</Chip>
    </>
  );
};

const LeafS: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = GS;
  const d = shapes(g);
  const O = P(g, 0, 0), M = P(g, 6, 0), Pp = P(g, 6, 6);
  const six1 = wf(scene, 0, 'six'), six2 = wf(scene, 0, 'six', 0, 0, 1);
  const pAt = wf(scene, 0, 'p');
  const slice = wf(scene, 1, 'two');
  const end = lineEnd(scene, 5);
  const qq = wf(scene, 2, 'quarter');
  const tri = wf(scene, 2, 'triangle');
  const l1 = P(g, 3, 0.9), l2 = P(g, 6.9, 3);
  return (
    <>
      <Fig g={g} id="s3" leaf={1 - 0.75 * ease(f, qq, 12)}>
        <Lay d={d.SEC} start={qq} op={0.5} fill={AMB} stroke={AMB} sw={5} />
        <Lay d={d.TRI} start={tri} op={0.4} fill={VIO} stroke={VIO} sw={5} />
        <Seg a={O} b={M} start={six1} color={GRN} w={10} />
        <Seg a={M} b={Pp} start={six2} color={GRN} w={10} />
        <Seg a={O} b={Pp} start={at(scene, 1)} color={RED} w={10} />
        <Dot p={O} start={wf(scene, 0, 'cross')} color={INK} />
        <Dot p={Pp} start={pAt} color={INK} />
      </Fig>
      <OLab g={g} start={0} size={52} />
      <PL x={Pp[0] + 18} y={Pp[1] - 24} ax={0} start={pAt} size={56} color={INK}>P</PL>
      <PL x={l1[0]} y={l1[1]} pill start={six1} size={52} color={GRN}>6</PL>
      <PL x={l2[0]} y={l2[1]} pill start={six2} size={52} color={GRN}>6</PL>
      <PL x={P(g, 2.8, 7.4)[0]} y={P(g, 2.8, 7.4)[1]} start={slice} size={48} color={AMB}>slice</PL>
      <EqSplit x={PX} y={125} parts={[[T`36\pi \div 4`, wf(scene, 3, 'quarter')], [T`= 9\pi`, wf(scene, 3, 'nine')]]} />
      <EqSplit x={PX} y={225} parts={[[T`6 \times 6 \div 2`, wf(scene, 3, 'triangle')], [T`= 18`, wf(scene, 3, 'eighteen')]]} />
      <EqSplit x={PX} y={345} parts={[[T`\text{slice} ={}`, wf(scene, 4, 'slice')], [T`9\pi - 18`, wf(scene, 4, 'nine')]]} />
      <EqSplit x={PX} y={445} parts={[[T`\text{leaf} = 2 \times (9\pi - 18)`, wf(scene, 4, 'double')]]} />
      <EqSplit x={PX} y={560} parts={[[T`\text{shaded} ={}`, at(scene, 5)], [T`18\pi - 36`, wf(scene, 5, 'eighteen')]]} lastColor={OK} color={OK} />
      <Choices x={PX} y={680} cols={3} greenAt={wf(scene, 5, 'c')} />
      <Confetti x={1600} y={330} start={end} seed={4} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = GS;
  const d = shapes(g);
  const O = P(g, 0, 0), Pp = P(g, 6, 6);
  const sq = wf(scene, 0, 'square');
  const cov = wf(scene, 1, 'covered');
  const q1 = wf(scene, 2, 'each'), q2 = wf(scene, 2, 'one');
  const nine = wf(scene, 2, 'nine');
  const end = lineEnd(scene, 4);
  const a = P(g, 8.7, 2.4), b = P(g, 2.4, 8.7);
  const s1 = P(g, 3, 0.9), s2 = P(g, 0.9, 3);
  return (
    <>
      <Fig g={g} id="s4" glow={pulse(f, wf(scene, 4, 'get'), 50)}>
        <Lay d={d.SQ} start={sq} op={0.18} fill={GRN} stroke={GRN} sw={7} />
        <Lay d={d.LOW} start={wf(scene, 1, 'each')} end={cov} op={0.4} fill={VIO} />
        <Lay d={d.UP} start={wf(scene, 1, 'one')} end={cov} op={0.4} fill={AMB} />
        <Seg a={O} b={Pp} start={wf(scene, 1, 'cuts')} color={RED} w={9} />
        <Lay d={d.OQ1} start={q1} op={0.4} fill={VIO} stroke={VIO} sw={5} />
        <Lay d={d.OQ2} start={q2} op={0.4} fill={AMB} stroke={AMB} sw={5} />
      </Fig>
      <OLab g={g} start={0} size={52} />
      <PL x={Pp[0] + 18} y={Pp[1] - 24} ax={0} start={sq} size={56} color={INK}>P</PL>
      <PL x={s1[0]} y={s1[1]} pill start={sq} size={52} color={GRN}>6</PL>
      <PL x={s2[0]} y={s2[1]} pill start={sq} size={52} color={GRN}>6</PL>
      <PL x={a[0]} y={a[1]} start={nine} size={52} color={INK}><Tex tex={T`9\pi`} size={52} /></PL>
      <PL x={b[0]} y={b[1]} start={nine} size={52} color={INK}><Tex tex={T`9\pi`} size={52} /></PL>
      <EqSplit x={PX} y={125} parts={[[T`\text{square} = 6 \times 6`, sq], [T`= 36`, wf(scene, 3, 'thirty-six')]]} />
      <PL x={PX} y={245} ax={0} start={cov} size={56} color={GRN}>the square is all covered</PL>
      <EqSplit x={PX} y={340} parts={[[T`\text{each outside quarter} = 9\pi`, nine]]} />
      <EqSplit x={PX} y={460} parts={[[T`\text{covered} ={}`, at(scene, 3)], [T`36`, wf(scene, 3, 'thirty-six')], [T`{}+ 18\pi`, wf(scene, 3, 'plus')]]} />
      <EqSplit x={PX} y={600} parts={[[T`36\pi - (36 + 18\pi)`, wf(scene, 4, 'thirty-six')], [T`= 18\pi - 36`, wf(scene, 4, 'get')]]} lastColor={OK} color={OK} />
      <Chip x={PX} y={720} start={wf(scene, 4, 'again')} color={OK} size={56}>C again ✓</Chip>
      <Chime start={end} />
    </>
  );
};

// ---------- traps ----------
const TrapChip: React.FC<{ letter: string; tex: string; start: number; end: number; strike: number }> = ({ letter, tex, start, end, strike }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: PX, top: 130, display: 'flex', alignItems: 'center', gap: 14, background: '#fff', border: `5px solid ${RED}`, borderRadius: 18, padding: '4px 30px', fontSize: 56, fontWeight: 900, whiteSpace: 'nowrap', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)), transform: `scale(${pop(f, start)})`, transformOrigin: '0 50%' }}>
      <span style={{ color: RED }}>{letter}</span>
      <Tex tex={tex} size={56} color={INK} />
      {f >= strike && <div style={{ position: 'absolute', left: 10, top: '50%', height: 8, borderRadius: 4, background: RED, width: `${ease(f, strike, 10) * 100 - 3}%` }} />}
    </div>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const g = GS;
  const d = shapes(g);
  const L = [0, 1, 2, 3, 4, 5].map((i) => at(scene, i));
  const Pp = P(g, 6, 6);
  const dd = P(g, 3, 3);
  return (
    <>
      <Fig g={g} id="s5">
        <Lay d={d.SA} start={wf(scene, 0, 'slice')} end={L[1]} op={0.5} fill={AMB} stroke={AMB} sw={5} />
        <Lay d={d.SB} start={wf(scene, 0, 'two')} end={L[1]} op={0.5} fill={VIO} stroke={VIO} sw={5} />
        <Lay d={d.SA} start={wf(scene, 1, 'doubled')} end={L[2]} op={0.5} fill={GRN} stroke={GRN} sw={5} />
        <Lay d={d.SB} start={wf(scene, 1, 'doubled')} end={L[2]} op={0.5} fill={GRN} stroke={GRN} sw={5} />
        <Lay d={d.HALFQ} start={wf(scene, 2, 'half')} end={L[4]} op={0.3} fill={RED} stroke={RED} sw={6} dash="14 10" />
        <Lay d={d.SQ} start={wf(scene, 4, 'six')} op={0.18} fill={GRN} stroke={GRN} sw={7} />
        <Lay d={d.SEC} start={wf(scene, 4, 'radius')} end={L[5]} op={0.15} fill={RED} stroke={RED} sw={6} dash="14 10" />
        <Lay d={d.LEFT} start={wf(scene, 5, 'small')} op={0.7} fill={RED} stroke={RED} sw={4} />
      </Fig>
      <OLab g={g} start={0} size={52} />
      <PL x={dd[0]} y={dd[1]} pill start={wf(scene, 1, 'doubled')} end={L[2]} size={52} color={RED}>×2</PL>
      <PL x={Pp[0] + 18} y={Pp[1] - 24} ax={0} start={wf(scene, 4, 'six')} size={52} color={INK}>P</PL>
      {/* B */}
      <TrapChip letter="B" tex={T`9\pi - 18`} start={wf(scene, 0, 'b')} end={L[1]} strike={wf(scene, 0, 'just')} />
      <PL x={PX} y={285} ax={0} start={wf(scene, 0, 'just')} end={L[1]} size={56} color={RED}>just one slice</PL>
      <PL x={PX} y={385} ax={0} start={wf(scene, 0, 'has')} end={L[1]} size={56} color={INK}>the leaf has two</PL>
      {/* D */}
      <TrapChip letter="D" tex={T`36\pi - 72`} start={wf(scene, 1, 'd')} end={L[2]} strike={wf(scene, 1, 'but')} />
      <PL x={PX} y={285} ax={0} start={wf(scene, 1, 'doubled')} end={L[2]} size={56} color={RED}>the leaf doubled</PL>
      <PL x={PX} y={385} ax={0} start={wf(scene, 1, 'equals')} end={L[2]} size={56} color={INK}>shaded = just one leaf</PL>
      {/* E */}
      <TrapChip letter="E" tex={T`18\pi`} start={wf(scene, 2, 'e')} end={L[4]} strike={wf(scene, 3, 'too')} />
      <PL x={PX} y={285} ax={0} start={wf(scene, 2, 'half')} end={L[4]} size={52} color={RED}>half of the quarter circle</PL>
      <EqSplit x={PX} y={350} end={L[4]} parts={[[T`36\pi \div 2 = 18\pi`, wf(scene, 2, 'eighteen')]]} />
      <EqSplit x={PX} y={510} end={L[4]} parts={[[T`\text{covered} = 36 + 18\pi`, wf(scene, 3, 'thirty-six')]]} />
      <EqSplit x={PX} y={620} end={L[4]} parts={[[T`36 + 18\pi > 18\pi`, wf(scene, 3, 'more')]]} />
      {/* A */}
      <TrapChip letter="A" tex={T`36 - 9\pi`} start={wf(scene, 4, 'a')} end={INF} strike={wf(scene, 5, 'cover')} />
      <EqSplit x={PX} y={260} parts={[[T`6 \times 6`, wf(scene, 4, 'six')], [T`{}- \dfrac{\pi \cdot 6^2}{4}`, wf(scene, 4, 'radius')]]} />
      <PL x={PX} y={475} ax={0} start={wf(scene, 5, 'small')} size={52} color={RED}>a small corner of the square</PL>
      <PL x={PX} y={565} ax={0} start={wf(scene, 5, 'cover')} size={52} color={RED}>all covered by the half circles</PL>
    </>
  );
};

// ---------- variant ----------
const GV = mk(150, 770, 26, 20);
const VCard: React.FC<{ x?: number; w: number; b: number }> = ({ x = 1000, w, b }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: 125, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 32px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 700, lineHeight: 1.35 }}>
      <span>Your turn: the quarter circle now has radius 20, with a half circle on each straight edge.</span>{' '}
      <span style={{ opacity: ease(f, b, 10) }}>What is the area of the part outside both half circles?</span>
    </div>
  );
};
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sh = wf(scene, 1, 'outside');
  return (
    <>
      <VCard w={880} b={at(scene, 1)} />
      <Fig g={GV} id="v" grow={ease(f, 0, 30)} glow={pulse(f, sh, 50)} />
      <OLab g={GV} start={0} size={52} />
      <Dim g={GV} lab="20" start={wf(scene, 0, 'twenty')} />
    </>
  );
};
const GP2 = mk(1090, 640, 13, 20);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VCard x={60} w={980} b={0} />
    <Fig g={GP2} id="v2" />
    <OLab g={GP2} start={0} size={52} />
    <Dim g={GP2} lab="20" start={0} />
    <Countdown scene={scene} seconds={5} x={1640} y={560} tick={TICK} />
  </>
);

const GVA = mk(110, 770, 22, 20);
const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = GVA;
  const d = shapes(g);
  const end = lineEnd(scene, 3);
  const leaf = wf(scene, 1, 'leaf');
  const fifty = wf(scene, 0, 'fifty');
  const l1 = P(g, 15, 5), l2 = P(g, 5, 15);
  return (
    <>
      <Fig g={g} id="va" leaf={ease(f, leaf, 12) - 0.75 * ease(f, wf(scene, 2, 'quarter'), 12)} glow={pulse(f, wf(scene, 1, 'outside'), 40)}>
        <Lay d={d.SEC} start={wf(scene, 2, 'quarter')} op={0.5} fill={AMB} stroke={AMB} sw={5} />
        <Lay d={d.TRI} start={wf(scene, 2, 'triangle')} op={0.4} fill={VIO} stroke={VIO} sw={5} />
      </Fig>
      <OLab g={g} start={0} size={52} />
      <Dim g={g} lab="20" start={0} />
      <PL x={l1[0]} y={l1[1]} start={fifty} size={52} color={INK}><Tex tex={T`50\pi`} size={52} /></PL>
      <PL x={l2[0]} y={l2[1]} start={fifty} size={52} color={INK}><Tex tex={T`50\pi`} size={52} /></PL>
      <EqSplit x={PX} y={125} parts={[[T`\pi \cdot 20^2 \div 4`, wf(scene, 0, 'quarter')], [T`= 100\pi`, wf(scene, 0, 'hundred')]]} />
      <EqSplit x={PX} y={225} parts={[[T`\pi \cdot 10^2 \div 2`, wf(scene, 0, 'radius')], [T`= 50\pi`, fifty]]} />
      <EqSplit x={PX} y={335} parts={[[T`50\pi + 50\pi`, wf(scene, 1, 'two')], [T`= 100\pi`, wf(scene, 1, 'match')]]} />
      <EqSplit x={PX} y={455} parts={[[T`\text{slice} ={}`, wf(scene, 2, 'slice')], [T`25\pi - 50`, wf(scene, 2, 'twenty-five')]]} />
      <EqSplit x={PX} y={555} parts={[[T`\text{leaf} = 2 \times (25\pi - 50)`, wf(scene, 2, 'double')]]} />
      <EqSplit x={PX} y={670} size={66} parts={[[T`\text{area} ={}`, at(scene, 3)], [T`50\pi - 100`, wf(scene, 3, 'fifty')]]} lastColor={OK} color={OK} />
      <Confetti x={1500} y={700} start={end} seed={9} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = GS;
  const miss = wf(scene, 0, 'miss');
  const ov = wf(scene, 0, 'overlap');
  return (
    <>
      <Fig g={g} id="r" glow={pulse(f, miss, 50) * 0.9} leaf={ease(f, ov, 12)} />
      <OLab g={g} start={0} size={52} />
      <EqSplit x={PX} y={150} parts={[[T`\text{pieces}`, wf(scene, 0, 'pieces')], [T`\text{ add up to the whole}`, wf(scene, 0, 'whole')]]} />
      <PL x={PX} y={290} ax={0} start={miss} size={56} color={MET}>missed: the gray part</PL>
      <PL x={PX} y={390} ax={0} start={ov} size={56} color={GRN}>overlap: the leaf</PL>
      <Chip x={PX} y={520} start={wf(scene, 0, 'equals')} color={VIO} size={60}>missed = overlap</Chip>
      <SignOff start={at(scene, 1, 0.1)} text="Happy leaf hunting!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-areas': Areas,
  'sol1-swap': Swap,
  'sol1-leaf': LeafS,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the quarter circle with both half circles, gray leftover, no answer.
export const Thumb: React.FC = () => {
  const g = mk(70, 560, 40);
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['What’s', 'Left', <span key="u" style={{ color: RED }}>Over?</span>]}>
      <svg width={660} height={640} style={{ overflow: 'visible' }}>
        <g transform="translate(-20 -60)">
          <Fig g={g} id="t" bare />
          <text x={g.ox + 240} y={g.oy + 80} textAnchor="middle" fontSize={56} fontWeight={900} fill={MET} fontFamily="inherit">12</text>
        </g>
      </svg>
    </ThumbFrame>
  );
};

void Arrow;
export type { Scene };
