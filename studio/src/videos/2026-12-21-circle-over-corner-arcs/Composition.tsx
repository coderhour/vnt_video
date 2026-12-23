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

export const SLUG = '2026-12-21-circle-over-corner-arcs';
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
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 12, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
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

// ---------- the figure ----------
type G = { ox: number; oy: number; s: number; w: number; h: number; a: number };
const FIG_OY = 770;
const mkG = (ox: number, s: number, h = 13.4, w = 12, a = 6): G => ({ ox, oy: FIG_OY, s, w, h, a });
/** Radius of the top circle tangent to the top edge and both quarter circles (drawn height h). */
const rOf = (g: G) => (g.h * g.h) / (2 * (g.h + g.a));
const pt = (g: G, x: number, y: number): [number, number] => [g.ox + g.s * x, g.oy - g.s * y];
const ctr = (g: G): [number, number] => [g.w / 2, g.h - rOf(g)];
/** Touch point of the left quarter circle and the top circle (on the segment from the left corner to the centre). */
const touchL = (g: G): [number, number] => {
  const r = rOf(g);
  const k = g.a / (g.a + r);
  const c = ctr(g);
  return [c[0] * k, c[1] * k];
};

type Pc = { lift?: number; fade?: number; flash?: number; glow?: number };
type Pcs = Partial<Record<'L' | 'R' | 'T', Pc>>;
const FigG: React.FC<{ g: G; pc?: Pcs; grey?: number; q?: number; flashColor?: string }> = ({ g, pc = {}, grey = 0, q = 0, flashColor = RED }) => {
  const r = rOf(g);
  const R = g.a * g.s;
  const x0 = g.ox, x1 = g.ox + g.w * g.s, y0 = g.oy, yT = g.oy - g.h * g.s;
  const [cx, cy] = pt(g, g.w / 2, g.h - r);
  const rr = r * g.s;
  const paths: Record<'L' | 'R' | 'T', string> = {
    L: `M${x0} ${y0} L${x0 + R} ${y0} A${R} ${R} 0 0 0 ${x0} ${y0 - R} Z`,
    R: `M${x1} ${y0} L${x1 - R} ${y0} A${R} ${R} 0 0 1 ${x1} ${y0 - R} Z`,
    T: `M${cx - rr} ${cy} A${rr} ${rr} 0 1 0 ${cx + rr} ${cy} A${rr} ${rr} 0 1 0 ${cx - rr} ${cy} Z`,
  };
  const stroke: Record<'L' | 'R' | 'T', string> = { L: INK, R: INK, T: VIO };
  return (
    <>
      <rect x={x0} y={yT} width={g.w * g.s} height={g.h * g.s} fill={GREY} />
      <rect x={x0} y={yT} width={g.w * g.s} height={g.h * g.s} fill="#5b6478" opacity={grey * 0.38} />
      <rect x={x0} y={yT} width={g.w * g.s} height={g.h * g.s} fill="none" stroke={INK} strokeWidth={5} />
      {(['L', 'R', 'T'] as const).map((k) => {
        const p = pc[k] ?? {};
        const lift = p.lift ?? 0, fade = p.fade ?? 0, flash = p.flash ?? 0, glow = p.glow ?? 0;
        return (
          <g key={k}>
            {lift > 0 && <path d={paths[k]} fill={GREY} stroke="#9aa0aa" strokeWidth={3} strokeDasharray="10 8" />}
            {glow > 0 && <path d={paths[k]} fill="none" stroke={AMB} strokeWidth={16} strokeLinejoin="round" opacity={glow * 0.7} />}
            <g transform={`translate(0 ${-lift * 26})`} opacity={1 - fade} style={lift > 0 ? { filter: 'drop-shadow(0 10px 8px rgba(30,40,80,0.28))' } : undefined}>
              <path d={paths[k]} fill="#fff" stroke={stroke[k]} strokeWidth={k === 'T' ? 7 : 5} strokeLinejoin="round" />
              {flash > 0 && <path d={paths[k]} fill={flashColor} opacity={flash * 0.55} />}
              {k === 'T' && q > 0 && (
                <text x={cx} y={cy} textAnchor="middle" dominantBaseline="central" fontSize={rr * 1.15} fontWeight={900} fill={VIO} opacity={q}>?</text>
              )}
            </g>
          </g>
        );
      })}
    </>
  );
};
const Fig: React.FC<{ g: G; pc?: Pcs; grey?: number; q?: number; children?: React.ReactNode }> = ({ g, pc, grey, q, children }) => (
  <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
    <FigG g={g} pc={pc} grey={grey} q={q} />
    {children}
  </svg>
);

/** Dimension labels: the top edge (above) and the two bottom halves (below). No label on a vertical side. */
const Dims: React.FC<{ g: G; top: string; bot: string; start?: number; lColor?: string; lAt?: number; end?: number; size?: number }> = ({ g, top, bot, start = 0, lColor = INK, lAt, end = INF, size = 52 }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  const o = ease(f, start, 8) * (1 - ease(f, end - 7, 7));
  const x0 = g.ox, x1 = g.ox + g.w * g.s, xm = (x0 + x1) / 2;
  const yT = g.oy - g.h * g.s - 26, yb = g.oy + 14;
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: o }}>
        <g stroke={MET} strokeWidth={4} strokeLinecap="round">
          <line x1={x0} y1={yT} x2={x1} y2={yT} />
          <line x1={x0} y1={yT - 10} x2={x0} y2={yT + 10} />
          <line x1={x1} y1={yT - 10} x2={x1} y2={yT + 10} />
          <line x1={x0 + 4} y1={yb} x2={xm - 8} y2={yb} />
          <line x1={xm + 8} y1={yb} x2={x1 - 4} y2={yb} />
        </g>
      </svg>
      <PL x={xm} y={yT - 8} ay={100} start={start} end={end} size={size} color={MET}>{top}</PL>
      <PL x={(x0 + xm) / 2} y={yb + 8} ay={0} start={start} end={end} size={size} color={lAt !== undefined && f >= lAt ? lColor : MET} scaleIn={lAt !== undefined && f >= lAt}>{bot}</PL>
      <PL x={(xm + x1) / 2} y={yb + 8} ay={0} start={start} end={end} size={size} color={MET}>{bot}</PL>
    </>
  );
};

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

/** The right triangle: left corner, bottom middle (right angle), centre of the top circle. */
const Tri: React.FC<{ g: G; start: number; end?: number; color?: string; fill?: number; mark?: number }> = ({ g, start, end = INF, color = GRN, fill = 0.2, mark }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const L = pt(g, 0, 0), M = pt(g, g.w / 2, 0), c = ctr(g), Cc = pt(g, c[0], c[1]);
  const o = ease(f, start, 14) * (1 - ease(f, end - 7, 7));
  return (
    <g opacity={o}>
      <polygon points={`${L[0]},${L[1]} ${M[0]},${M[1]} ${Cc[0]},${Cc[1]}`} fill={color} fillOpacity={fill} stroke={color} strokeWidth={8} strokeLinejoin="round" />
      {mark !== undefined && f >= mark && <path d={`M${M[0] - 30} ${M[1]} L${M[0] - 30} ${M[1] - 30} L${M[0]} ${M[1] - 30}`} fill="none" stroke={color} strokeWidth={6} opacity={ease(f, mark, 8)} />}
    </g>
  );
};

// ---------- question card and the five choice chips ----------
const CHOICE_TEX = [36, 34, 27, 25, 16].map((k) => T`144 - ${k}\pi`);
const QCard: React.FC<{ x: number; y: number; w: number; sz?: number; m1?: number; m2?: number; m3?: number; m4?: number }> = ({ x, y, w, sz = 48, m1 = INF, m2 = INF, m3 = INF, m4 = INF }) => {
  const f = useCurrentFrame();
  const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 32px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.35, opacity: ease(f, 0, 8), transform: `translateY(${(1 - ease(f, 0, 12)) * 24}px)` }}>
      A square has {mk(m1, 'side 12')}. Quarter circles with {mk(m2, 'radius 6')} are drawn at its two bottom corners. A circle {mk(m3, 'touches both quarter circles and the top side')} of the square. What is the {mk(m4, 'area of the shaded region')}?
    </div>
  );
};
const CW = 316, CHH = 70;
const Choices: React.FC<{ x: number; y: number; cols: number; pulses?: number[]; greenAt?: number; start?: number }> = ({ x, y, cols, pulses = [], greenAt = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <>
      {CHOICE_TEX.map((c, i) => {
        const col = i % cols, row = Math.floor(i / cols);
        const p = pulses[i] === undefined ? 0 : pulse(f, pulses[i]);
        const green = i === 1 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ position: 'absolute', left: x + col * (CW + 16), top: y + row * (CHH + 12), width: CW, height: CHH, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: green ? 8 : 12, whiteSpace: 'nowrap',
            background: green ? OK : C.card, color: green ? '#fff' : INK, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, fontSize: 48, fontWeight: 800,
            boxShadow: '0 4px 14px rgba(30,40,80,0.08)', opacity: ease(f, start + i * 2, 8), transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})`, overflow: 'visible' }}>
            <span style={{ color: green ? '#fff' : VIO, fontWeight: 900 }}>{'ABCDE'[i]}</span>
            <Tex tex={c} size={48} color={green ? '#fff' : INK} />
            {green && <div style={{ position: 'absolute', right: -22, top: -26, width: 56, height: 56, borderRadius: 28, background: OK, color: '#fff', border: '3px solid #fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, lineHeight: 1 }}>✓</div>}
          </div>
        );
      })}
    </>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = mkG(560, 44);
  const [cx, cy] = pt(g, 6, g.h - rOf(g));
  const kAt = wf(scene, 0, "kurt's");
  const lockAt = wf(scene, 0, 'lock');
  return (
    <>
      <Fig g={g} q={ease(f, 0, 8)}>
        <Seg a={[cx + rOf(g) * g.s * 0.75, cy + 20]} b={[1170, 470]} start={lockAt} color={VIO} w={7} />
      </Fig>
      <Dims g={g} top="12" bot="6" />
      <Chip x={1180} y={250} start={kAt} color={GRN} size={60}>Kurt&apos;s square</Chip>
      <Chip x={1180} y={440} start={lockAt} color={VIO} size={60}><Tex tex={T`r = {?}`} size={60} color="#fff" /></Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const g = mkG(560 - 260 * k, 44 - 4 * k);
  const c = ctr(g);
  const tl = touchL(g);
  const both = wf(scene, 3, 'both');
  const topAt = wf(scene, 3, 'top');
  const whatAt = wf(scene, 3, 'what');
  const pulses = [wf(scene, 4, 'a'), wf(scene, 4, 'b'), wf(scene, 5, 'c'), wf(scene, 5, 'd'), wf(scene, 6, 'e')];
  const greyAt = wf(scene, 3, 'shaded');
  return (
    <>
      <Fig g={g} q={1} grey={pulse(f, greyAt, 34)}>
        <Ring p={pt(g, tl[0], tl[1])} start={both} end={whatAt} />
        <Ring p={pt(g, g.w - tl[0], tl[1])} start={both + 6} end={whatAt} />
        <Ring p={pt(g, c[0], g.h)} start={topAt} end={whatAt} />
      </Fig>
      <Dims g={g} top="12" bot="6" />
      <QCard x={860} y={125} w={1000} m1={wf(scene, 1, 'side')} m2={wf(scene, 2, 'radius')} m3={wf(scene, 3, 'touches')} m4={wf(scene, 3, 'area')} />
      <Choices x={860} y={582} cols={3} start={0} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = mkG(110, 26);
  g.oy = 815;
  const takeAt = wf(scene, 0, 'take');
  const known = wf(scene, 1, 'quarter');
  const mystery = wf(scene, 1, 'mystery');
  const glow = ease(f, takeAt, 10) * (1 - ease(f, at(scene, 1), 10));
  const [cx, cy] = pt(g, 6, g.h - rOf(g));
  return (
    <>
      <QCard x={60} y={118} w={1800} />
      <Choices x={60} y={366} cols={5} />
      <Fig g={g} q={1 - ease(f, mystery, 8)} pc={{ L: { glow }, R: { glow }, T: { glow } }}>
        {f >= known && (
          <g opacity={ease(f, known, 10)} fill="none" stroke={OK} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round">
            <path d={`M${g.ox + 40} ${g.oy - 48} l22 22 l42 -50`} />
            <path d={`M${g.ox + g.w * g.s - 110} ${g.oy - 48} l22 22 l42 -50`} />
          </g>
        )}
      </Fig>
      <PL x={cx} y={cy + 4} start={mystery} size={56} color={VIO}>r = ?</PL>
      <EqSplit x={600} y={470} parts={[[T`12 \times`, wf(scene, 0, 'twelve')], [T`12`, wf(scene, 0, 'twelve', 0, 0, 1)], [T`= 144`, wf(scene, 0, 'one hundred forty-four')]]} size={64} lastColor={GRN} />
      <PL x={600} y={590} ax={0} start={takeAt} size={52} color={AMB}>take these three white pieces away</PL>
      <PL x={600} y={680} ax={0} start={known} size={52} color={OK}>✓ quarter circles: known (radius 6)</PL>
      <PL x={600} y={770} ax={0} start={mystery} size={52} color={VIO}>top circle: radius r = ?</PL>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => {
  const g = mkG(1492, 16);
  g.oy = 326;
  return (
    <>
      <QCard x={60} y={125} w={1240} />
      <Choices x={60} y={450} cols={3} />
      <Fig g={g} q={1} />
      <Countdown scene={scene} seconds={5} x={1600} y={600} tick={TICK} />
    </>
  );
};

// ---------- solution 1 ----------
const FIG1 = 200;
const Center: SceneComponent = ({ scene }) => {
  const g = mkG(FIG1, 40);
  const c = ctr(g);
  const Cp = pt(g, c[0], c[1]);
  const top = pt(g, c[0], g.h);
  const M = pt(g, g.w / 2, 0), Lp = pt(g, 0, 0);
  const tl = touchL(g);
  const T1 = pt(g, tl[0], tl[1]);
  const touchTop = wf(scene, 0, 'touches');
  const ctrAt = wf(scene, 0, 'center');
  const rAt = wf(scene, 0, 'r', 0, 0, 1);
  const mid = wf(scene, 1, 'middle');
  const six = wf(scene, 1, 'six');
  const hgt = wf(scene, 2, 'height');
  const join = wf(scene, 3, 'join');
  const tchAt = wf(scene, 3, 'touch');
  const six2 = wf(scene, 3, 'six');
  const rAt2 = wf(scene, 3, 'r');
  return (
    <>
      <Fig g={g} q={0}>
        <Ring p={top} start={touchTop} end={ctrAt + 20} />
        <Seg a={top} b={Cp} start={ctrAt} color={VIO} w={9} />
        <Dot p={Cp} start={ctrAt} color={VIO} />
        <Seg a={M} b={pt(g, g.w / 2, g.h)} start={mid} color={MET} w={5} dash="14 12" dur={20} />
        <Seg a={Lp} b={M} start={six} color={GRN} w={10} />
        <Seg a={M} b={Cp} start={hgt} color={GRN} w={10} dur={18} />
        <Seg a={Lp} b={T1} start={join} color={INK} w={10} dur={14} />
        <Seg a={T1} b={Cp} start={join + 12} color={VIO} w={10} dur={14} />
        <Dot p={T1} start={tchAt} color={INK} r={14} />
      </Fig>
      <Dims g={g} top="12" bot="6" lColor={GRN} lAt={six} />
      <PL x={pt(g, 6.35, g.h - 1.7)[0]} y={pt(g, 6.35, g.h - 1.7)[1]} ax={0} start={rAt} size={60} color={VIO}><Tex tex="r" size={60} color={VIO} /></PL>
      <PL x={pt(g, 6, c[1] * 0.17)[0]} y={pt(g, 6, c[1] * 0.17)[1]} pill start={wf(scene, 2, 'twelve')} size={58} color={GRN}><Tex tex={T`12 - r`} size={58} color={GRN} /></PL>
      <PL x={(Lp[0] + T1[0]) / 2} y={(Lp[1] + T1[1]) / 2} pill start={six2} size={56} color={INK}>6</PL>
      <PL x={(T1[0] + Cp[0]) / 2} y={(T1[1] + Cp[1]) / 2} pill start={rAt2} size={56} color={VIO}><Tex tex="r" size={56} color={VIO} /></PL>
      <EqSplit x={860} y={190} parts={[[T`\text{height} =`, hgt], [T`12`, wf(scene, 2, 'twelve')], [T`- r`, wf(scene, 2, 'minus')]]} size={62} />
      <EqSplit x={860} y={330} parts={[[T`\text{center to center} =`, join + 12], [T`6`, six2], [T`+ r`, wf(scene, 3, 'plus')]]} size={62} />
    </>
  );
};

const Pythag: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m0 = wf(scene, 5, 'radius');
  const h = 13.4 - 1.4 * ease(f, m0, 34);
  const g = mkG(FIG1, 40, h);
  const c = ctr(g);
  const Cp = pt(g, c[0], c[1]);
  const mid = pt(g, 6 * 0.64, c[1] * 0.64);
  const vert = pt(g, 6, c[1] * 0.17);
  const triAt = wf(scene, 0, 'right');
  const six = wf(scene, 0, 'six');
  const tw = wf(scene, 0, 'twelve');
  const six2 = wf(scene, 0, 'six', 0, 0, 1);
  const X = 780;
  const e1 = wf(scene, 4, 'cancel');
  const fullAt = wf(scene, 3, 'squared', 0, 8);
  return (
    <>
      <Fig g={g} q={0}>
        <Tri g={g} start={triAt} mark={triAt + 6} />
        <Dot p={Cp} start={0} color={VIO} />
      </Fig>
      <Dims g={g} top="12" bot="6" lColor={GRN} lAt={six} />
      <PL x={vert[0]} y={vert[1]} pill start={tw} size={58} color={GRN}><Tex tex={T`12 - r`} size={58} color={GRN} /></PL>
      <PL x={mid[0]} y={mid[1]} pill start={six2} size={58} color={GRN}><Tex tex={T`6 + r`} size={58} color={GRN} /></PL>
      <Chip x={pt(g, 6, c[1] + 1.8)[0]} y={pt(g, 6, c[1] + 1.8)[1]} center start={wf(scene, 5, 'four')} color={VIO} size={56}><Tex tex={T`r = 4`} size={56} color="#fff" /></Chip>
      {/* panel */}
      <EqSplit x={X} y={125} parts={[[T`6^2`, wf(scene, 1, 'six')], [T`+ (12 - r)^2`, wf(scene, 1, 'twelve')], [T`= (6 + r)^2`, wf(scene, 1, 'equals')]]} />
      <EqSplit x={X} y={212} parts={[[T`36`, wf(scene, 2, 'thirty-six')], [T`+ 144`, wf(scene, 2, 'one hundred forty-four')], [T`- 24r`, wf(scene, 2, 'twenty-four')], [T`+ r^2`, wf(scene, 2, 'plus', 0, 0, 1)]]} />
      <PL x={1500} y={238} ax={0} start={wf(scene, 2, 'left')} size={52} color={VIO}>left side</PL>
      <EqSplit x={X} y={299} parts={[[T`36`, wf(scene, 3, 'thirty-six')], [T`+ 12r`, wf(scene, 3, 'twelve')], [T`+ r^2`, wf(scene, 3, 'plus', 0, 0, 1)]]} />
      <PL x={1500} y={325} ax={0} start={wf(scene, 3, 'right')} size={52} color={VIO}>right side</PL>
      <Steps x={X} y={394} size={56} steps={[[fullAt, T`36 + 144 - 24r + r^2 = 36 + 12r + r^2`], [e1, T`\cancel{36} + 144 - 24r + \cancel{r^2} = \cancel{36} + 12r + \cancel{r^2}`]]} />
      <EqSplit x={X} y={486} parts={[[T`144`, wf(scene, 4, 'one hundred forty-four')], [T`- 24r`, wf(scene, 4, 'twenty-four')], [T`= 12r`, wf(scene, 4, 'twelve')]]} />
      <PL x={X} y={582} ax={0} start={wf(scene, 5, 'add')} end={wf(scene, 5, 'thirty-six', 0, 10)} size={52} color={VIO}>add 24r to both sides</PL>
      <EqSplit x={X} y={600} parts={[[T`36r`, wf(scene, 5, 'thirty-six')], [T`= 144`, wf(scene, 5, 'one hundred forty-four')]]} />
      <EqSplit x={X} y={692} parts={[[T`r =`, wf(scene, 5, 'radius')], [T`4`, wf(scene, 5, 'four')]]} size={66} lastColor={OK} color={OK} />
    </>
  );
};

const Area: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = mkG(FIG1, 40, 12);
  const X = 780;
  const qAt = wf(scene, 0, 'thirty-six');
  const topAt = wf(scene, 0, 'top');
  const nineAt = wf(scene, 0, 'nine');
  const sixteenAt = wf(scene, 0, 'sixteen');
  const ctrp = ctr(g);
  const L2 = at(scene, 1);
  const lf = (start: number) => ease(f, start, 14);
  const fd = (start: number) => ease(f, start + 22, 16);
  const l1 = wf(scene, 1, 'two'), l2 = wf(scene, 1, 'quarter', 0, 6), l3 = wf(scene, 1, 'top');
  const g1 = pulse(f, qAt, 40), g2 = pulse(f, topAt + 20, 40);
  const end = lineEnd(scene, 2);
  const qL = pt(g, 2.1, 2.1), qR = pt(g, 12 - 2.1, 2.1), tc = pt(g, ctrp[0], ctrp[1]);
  const dy = (start: number) => -lf(start) * 26;
  return (
    <>
      <Fig g={g} q={0}
        pc={{
          L: { flash: g1 * 0.9, lift: lf(l1), fade: fd(l1) },
          R: { flash: g1 * 0.9, lift: lf(l2), fade: fd(l2) },
          T: { flash: g2 * 0.9, lift: lf(l3), fade: fd(l3) },
        }}
      />
      <Dims g={g} top="12" bot="6" />
      <PL x={qL[0]} y={qL[1] + dy(l1) - 4} start={nineAt} end={l1} size={56} color={INK}><Tex tex={T`9\pi`} size={56} /></PL>
      <PL x={qR[0]} y={qR[1] + dy(l2) - 4} start={nineAt} end={l2} size={56} color={INK}><Tex tex={T`9\pi`} size={56} /></PL>
      <PL x={tc[0]} y={tc[1] + dy(l3) + 40} start={sixteenAt} end={l3} size={56} color={VIO}><Tex tex={T`16\pi`} size={56} color={VIO} /></PL>
      <EqSplit x={X} y={140} parts={[[T`36\pi`, qAt], [T`\div 4`, wf(scene, 0, 'divided')], [T`= 9\pi`, nineAt]]} />
      <EqSplit x={X} y={230} parts={[[T`4^2 \pi`, wf(scene, 0, 'four', 0, 0, 1)], [T`= 16\pi`, sixteenAt]]} />
      <EqSplit x={X} y={345} size={64} parts={[[T`144`, L2], [T`- 9\pi`, l1 + 6], [T`- 9\pi`, l2 + 6], [T`- 16\pi`, l3 + 6]]} />
      <EqSplit x={X} y={440} size={66} parts={[[T`=\; 144 -`, at(scene, 2)], [T`34\pi`, wf(scene, 2, 'thirty-four')]]} lastColor={OK} color={OK} />
      <Choices x={X} y={566} cols={3} greenAt={wf(scene, 2, 'pi')} />
      <Confetti x={X + CW * 1.5 + 16} y={600} start={end} seed={4} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = mkG(FIG1, 40, 12);
  const c = ctr(g);
  const Lp = pt(g, 0, 0), M = pt(g, 6, 0), Cp = pt(g, c[0], c[1]);
  const X = 780;
  const L6 = at(scene, 5), L7 = at(scene, 6);
  const chg = wf(scene, 0, 'change');
  const glow = pulse(f, chg, 70) * 0.8 + 0.2 * ease(f, chg, 10);
  const canc = wf(scene, 1, 'cancels');
  const e8 = wf(scene, 3, 'eight'), e10 = wf(scene, 3, 'ten');
  const mid = pt(g, 6 * 0.64, c[1] * 0.64);
  const vert = pt(g, 6, c[1] * 0.17);
  // mini 3-4-5 triangle: right angle corner Q, grows x2, then slides onto ours
  const u = 40;
  const grow = ease(f, wf(scene, 3, 'doubled'), 20);
  const slide = ease(f, wf(scene, 3, 'and'), 26);
  const t = 1 + grow;
  const Q0: [number, number] = [1830, 800];
  const Q: [number, number] = [Q0[0] + (M[0] - Q0[0]) * slide, Q0[1] + (M[1] - Q0[1]) * slide];
  const miniStart = wf(scene, 3, 'three');
  const miniEnd = wf(scene, 3, 'eighteen');
  const mo = ease(f, miniStart, 10) * (1 - ease(f, miniEnd, 10));
  const mini = (
    <g opacity={mo}>
      <polygon points={`${Q[0] - 3 * u * t},${Q[1]} ${Q[0]},${Q[1]} ${Q[0]},${Q[1] - 4 * u * t}`} fill={AMB} fillOpacity={0.25} stroke={AMB} strokeWidth={8} strokeLinejoin="round" />
    </g>
  );
  const ghost = { r: 5 };
  const Cg = pt(g, 6, 12 - ghost.r);
  const len = Math.hypot(6, 12 - ghost.r);
  const Eg = pt(g, (6 * (6 + ghost.r)) / len, ((12 - ghost.r) * (6 + ghost.r)) / len);
  const stretch = ease(f, wf(scene, 5, 'stretches'), 20);
  const Eg2: [number, number] = [Lp[0] + (Eg[0] - Lp[0]) * (0.84 + 0.16 * stretch), Lp[1] + (Eg[1] - Lp[1]) * (0.84 + 0.16 * stretch)];
  const gAt = wf(scene, 5, 'bigger');
  const rowEnd = L6;
  return (
    <>
      <Fig g={g} q={0}>
        <Tri g={g} start={0} end={L6} />
        <Seg a={M} b={Cp} start={chg} end={canc + 24} color={AMB} w={18} opacity={glow} />
        <Seg a={Lp} b={Cp} start={chg} end={canc + 24} color={AMB} w={18} opacity={glow} />
        {mini}
        {/* L6: ghost triangle with a bigger circle */}
        {f >= gAt && (
          <g opacity={ease(f, gAt, 10)}>
            <circle cx={Cg[0]} cy={Cg[1]} r={ghost.r * g.s} fill="none" stroke={VIO} strokeWidth={6} strokeDasharray="14 10" opacity={0.7} />
            <polygon points={`${Lp[0]},${Lp[1]} ${M[0]},${M[1]} ${Cg[0]},${Cg[1]}`} fill="none" stroke={RED} strokeWidth={7} strokeDasharray="14 10" strokeLinejoin="round" />
          </g>
        )}
        <Seg a={Lp} b={Eg2} start={wf(scene, 5, 'stretches')} dur={20} color={RED} w={9} />
        <Arrow a={[Eg2[0] + 86, Eg2[1] + 100]} b={[Eg2[0] + 86, Eg2[1] + 20]} start={wf(scene, 5, 'stretches')} color={RED} />
        <Arrow a={[M[0] - 56, Cg[1] - 70]} b={[M[0] - 56, Cg[1] + 10]} start={wf(scene, 5, 'shrinks')} color={RED} />
        {f >= wf(scene, 5, 'match') && (
          <path d={`M${Cg[0] - 20} ${Cg[1] - 20} l40 40 m0 -40 l-40 40`} stroke={RED} strokeWidth={9} strokeLinecap="round" opacity={ease(f, wf(scene, 5, 'match'), 8)} />
        )}
      </Fig>
      <Dims g={g} top="12" bot="6" lColor={GRN} lAt={0} />
      {/* triangle labels: symbolic, then 8 and 10 */}
      <PL x={vert[0]} y={vert[1]} pill start={wf(scene, 0, 'twelve')} end={Math.min(L6, e8)} size={58} color={GRN}><Tex tex={T`12 - r`} size={58} color={GRN} /></PL>
      <PL x={vert[0]} y={vert[1]} pill start={e8} end={L6} size={58} color={GRN}>8</PL>
      <PL x={mid[0]} y={mid[1]} pill start={wf(scene, 0, 'six')} end={Math.min(L6, e10)} size={58} color={GRN}><Tex tex={T`6 + r`} size={58} color={GRN} /></PL>
      <PL x={mid[0]} y={mid[1]} pill start={e10} end={L6} size={58} color={GRN}>10</PL>
      <PL x={Q[0] - 1.5 * u * t} y={Q[1] + 14} ay={0} start={miniStart} end={miniEnd} size={52} color={AMB}>{t > 1.5 ? '6' : '3'}</PL>
      <PL x={Q[0] + 18} y={Q[1] - 2 * u * t} ax={0} start={miniStart} end={miniEnd} size={52} color={AMB}>{t > 1.5 ? '8' : '4'}</PL>
      <PL x={Q[0] - 1.5 * u * t - 36} y={Q[1] - 2 * u * t - 18} ax={100} start={miniStart} end={miniEnd} size={52} color={AMB}>{t > 1.5 ? '10' : '5'}</PL>
      {/* panel */}
      <Steps x={X} y={130} end={rowEnd} steps={[[wf(scene, 0, 'twelve'), T`(12 - r) + (6 + r)`], [canc, T`(12 - \cancel{r}) + (6 + \cancel{r})`], [wf(scene, 1, 'eighteen'), T`(12 - \cancel{r}) + (6 + \cancel{r}) = 18`]]} />
      <EqSplit x={X} y={230} end={rowEnd} parts={[[T`\text{leg} =`, wf(scene, 2, 'leg')], [T`6`, wf(scene, 2, 'six')]]} />
      <EqSplit x={X} y={320} end={rowEnd} parts={[[T`\text{other two sides add to}`, wf(scene, 2, 'other')], [T`18`, wf(scene, 2, 'eighteen')]]} />
      <EqSplit x={X} y={430} end={rowEnd} parts={[[T`6, 8, 10`, wf(scene, 3, 'six')], [T`= (3,`, wf(scene, 3, 'three')], [T`4,`, wf(scene, 3, 'four')], [T`5)`, wf(scene, 3, 'five')], [T`\times 2`, wf(scene, 3, 'doubled')]]} />
      <EqSplit x={X} y={520} end={rowEnd} parts={[[T`8 +`, wf(scene, 3, 'eight', 0, 0, 1)], [T`10`, wf(scene, 3, 'ten', 0, 0, 1)], [T`= 18`, wf(scene, 3, 'is')]]} />
      <EqSplit x={X} y={630} end={rowEnd} parts={[[T`12 - r`, wf(scene, 4, 'twelve')], [T`= 8`, wf(scene, 4, 'eight')]]} />
      <EqSplit x={X} y={720} end={rowEnd} parts={[[T`r =`, wf(scene, 4, 'r', 0, 0, 1)], [T`4`, wf(scene, 4, 'four')]]} size={66} lastColor={OK} color={OK} />
      <PL x={X} y={640} ax={0} start={wf(scene, 5, 'match')} size={72} color={RED}>no match</PL>
      {/* L7 */}
      <Chip x={X} y={250} start={L7} color={VIO} size={56}>When to use it</Chip>
      <PL x={X} y={380} ax={0} start={wf(scene, 6, 'a leg')} size={60} color={INK}>a leg + the slanted side</PL>
      <PL x={X} y={470} ax={0} start={wf(scene, 6, 'is a')} size={60} color={GRN}>= a number you know</PL>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = mkG(130, 40, 12);
  const c = ctr(g);
  const L = [0, 1, 2, 3, 4, 5].map((i) => at(scene, i));
  const X = 940;
  const hdr = (letter: string, s: number, e: number) => (
    <Chip x={X - 10} y={158} start={s} end={e} color={RED} size={60}>{letter}</Chip>
  );
  // figure state per trap
  const lift = (s: number) => ease(f, s, 14);
  const eT = wf(scene, 0, 'takes'), eOnly = wf(scene, 0, 'only');
  const dJust = wf(scene, 1, 'just'), dQ = wf(scene, 1, 'quarter');
  const inE = f < L[1], inD = f >= L[1] && f < L[2], inC = f >= L[2] && f < L[4], inA = f >= L[4];
  const pc: Pcs = {};
  if (inE) {
    pc.T = { lift: lift(eT) };
    pc.L = { flash: pulse(f, eOnly, 40) }; pc.R = { flash: pulse(f, eOnly, 40) };
    if (f > eOnly + 40) { pc.L = { flash: 0.5 }; pc.R = { flash: 0.5 }; }
  }
  if (inD) {
    pc.L = { lift: lift(dJust) }; pc.T = { lift: lift(dJust) };
    pc.R = { flash: f >= dQ ? 0.6 + 0.4 * Math.sin((f - dQ) / 5) : 0 };
  }
  const bandAt = wf(scene, 2, 'fills');
  const height6 = wf(scene, 2, 'six');
  const real = wf(scene, 3, 'real');
  const dips = wf(scene, 3, 'four');
  const hEnd = wf(scene, 4, 'one hundred forty-four');
  const wholeAt = wf(scene, 4, 'whole');
  const bot = pt(g, 6, c[1] - rOf(g));
  const topPx = pt(g, 6, 12);
  void topPx;
  return (
    <>
      <Card x={X - 40} y={130} w={940} h={700} start={0} />
      <Fig g={g} q={0} pc={pc}>
        {/* C: dashed band from height 6 to the top, dashed circle of diameter 6 */}
        {f >= bandAt && f < L[4] && (
          <g opacity={ease(f, bandAt, 12) * (1 - ease(f, L[4] - 6, 6))}>
            <rect x={g.ox} y={pt(g, 0, 12)[1]} width={12 * g.s} height={6 * g.s} fill={RED} fillOpacity={0.1} stroke={RED} strokeWidth={6} strokeDasharray="16 10" />
            <circle cx={pt(g, 6, 9)[0]} cy={pt(g, 6, 9)[1]} r={3 * g.s} fill="none" stroke={RED} strokeWidth={6} strokeDasharray="14 10" />
          </g>
        )}
        {f >= real && f < hEnd && <Dot p={bot} start={real} color={OK} r={16} />}
        {/* A: a whole circle of radius 6 */}
        {f >= wholeAt && (
          <circle cx={pt(g, 6, 6)[0]} cy={pt(g, 6, 6)[1]} r={6 * g.s} fill={RED} fillOpacity={0.12} stroke={RED} strokeWidth={7} strokeDasharray="16 10" opacity={ease(f, wholeAt, 12)} />
        )}
      </Fig>
      <Dims g={g} top="12" bot="6" size={48} />
      {/* E */}
      {hdr('E', wf(scene, 0, 'e'), L[1])}
      <EqSplit x={X} y={300} end={L[1]} parts={[[T`144 -`, wf(scene, 0, 'one hundred forty-four')], [T`16\pi`, wf(scene, 0, 'sixteen')]]} size={64} />
      <PL x={X} y={430} ax={0} start={eOnly} end={L[1]} size={60} color={RED}>forgot these two!</PL>
      {/* D */}
      {hdr('D', wf(scene, 1, 'd'), L[2])}
      <EqSplit x={X} y={300} end={L[2]} parts={[[T`144 -`, wf(scene, 1, 'one hundred forty-four')], [T`25\pi`, wf(scene, 1, 'twenty-five')]]} size={64} />
      <EqSplit x={X} y={430} end={L[2]} parts={[[T`9\pi`, wf(scene, 1, 'nine')], [T`+ 16\pi`, wf(scene, 1, 'sixteen')], [T`= 25\pi`, wf(scene, 1, 'plus')]]} />
      <PL x={X} y={560} ax={0} start={dQ} end={L[2]} size={56} color={RED}>the other one is left in!</PL>
      {/* C */}
      {hdr('C', wf(scene, 2, 'c'), L[4])}
      <PL x={X} y={300} ax={0} start={wf(scene, 2, 'fills')} end={L[4]} size={56} color={RED}>circle fills height 6 to the top</PL>
      <PL x={g.ox - 24} y={pt(g, 0, 6)[1]} ax={100} start={height6} end={L[4]} size={56} color={RED}>6</PL>
      <EqSplit x={X} y={400} end={L[4]} parts={[[T`r =`, wf(scene, 3, 'radius')], [T`3`, wf(scene, 3, 'three')]]} />
      <EqSplit x={X} y={500} end={L[4]} parts={[[T`18\pi`, wf(scene, 3, 'eighteen')], [T`+ 9\pi`, wf(scene, 3, 'nine')], [T`= 27\pi`, wf(scene, 3, 'twenty-seven')]]} />
      <PL x={bot[0] + 40} y={bot[1]} ax={0} start={dips} end={hEnd} size={52} color={OK} pill>height 4</PL>
      {/* A */}
      {hdr('A', wf(scene, 4, 'a'), INF)}
      <EqSplit x={X} y={300} parts={[[T`144 -`, wf(scene, 4, 'one hundred forty-four')], [T`36\pi`, wf(scene, 4, 'thirty-six')]]} size={64} />
      <EqSplit x={X} y={410} parts={[[T`\pi \times 6^2`, wholeAt], [T`= 36\pi`, wholeAt + 8]]} />
      <EqSplit x={X} y={530} parts={[[T`9\pi + 9\pi + 16\pi`, wf(scene, 5, 'they')], [T`= 34\pi`, wf(scene, 5, 'thirty-four')]]} lastColor={OK} color={OK} />
      <EqSplit x={X} y={640} parts={[[T`34\pi \ne 36\pi`, wf(scene, 5, 'pi')]]} />
    </>
  );
};

// ---------- variant ----------
const VG = (ox: number, s: number, h = 13.6) => mkG(ox, s, h, 24, 12);
const VCARD1 = 'Your turn: a 24 × 12 rectangle has quarter circles of radius 12 at its bottom corners.';
const VCARD2 = 'A circle touches both quarter circles and the top side. What is the shaded area?';
const VCard: React.FC<{ x: number; y: number; w: number; a: number; b: number }> = ({ x, y, w, a, b }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 32px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 700, lineHeight: 1.35 }}>
      <span style={{ opacity: ease(f, a, 10) }}>{VCARD1}</span>{' '}
      <span style={{ opacity: ease(f, b, 10) }}>{VCARD2}</span>
    </div>
  );
};
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = VG(1000, 34);
  const c = ctr(g);
  const tl = touchL(g);
  const b2 = at(scene, 1);
  const blink = wf(scene, 1, 'touches');
  const shaded = wf(scene, 1, 'shaded');
  const s24 = wf(scene, 0, 'twenty-four');
  return (
    <>
      <VCard x={60} y={125} w={860} a={0} b={b2} />
      <Fig g={g} q={1} grey={pulse(f, shaded, 40)}>
        <Ring p={pt(g, tl[0], tl[1])} start={blink} end={shaded} />
        <Ring p={pt(g, g.w - tl[0], tl[1])} start={blink + 6} end={shaded} />
        <Ring p={pt(g, c[0], g.h)} start={wf(scene, 1, 'top')} end={shaded} />
      </Fig>
      <Dims g={g} top="24" bot="12" start={s24} />
      <Chip x={1000 + 10} y={FIG_OY - 13.6 * 34 - 180} start={shaded} color={VIO} size={56}>Shaded area?</Chip>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => {
  const g = VG(100, 24);
  g.oy = 800;
  return (
    <>
      <VCard x={60} y={125} w={1240} a={0} b={0} />
      <Fig g={g} q={1} />
      <Countdown scene={scene} seconds={5} x={1600} y={600} tick={TICK} />
    </>
  );
};

const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m0 = wf(scene, 2, 'three', 0, 4, 0);
  const h = 13.6 - 1.6 * ease(f, m0, 34);
  const g = VG(110, 26, h);
  const c = ctr(g);
  const Cp = pt(g, c[0], c[1]);
  const Lp = pt(g, 0, 0), M = pt(g, 12, 0);
  const X = 800;
  const L4 = at(scene, 3), L5 = at(scene, 4);
  const end = lineEnd(scene, 5);
  const cAt = wf(scene, 0, 'center');
  const acrossAt = wf(scene, 0, 'across');
  const legAt = wf(scene, 0, 'and');
  const slAt = wf(scene, 0, 'slanted');
  const vert = pt(g, 12, c[1] * 0.17);
  const mid = pt(g, 12 * 0.64, c[1] * 0.64);
  const lf = (s: number) => ease(f, s, 14);
  const fd = (s: number) => ease(f, s + 22, 16);
  const p1 = wf(scene, 4, 'take', 0, 4), p2 = wf(scene, 4, 'take', 0, 24), p3 = wf(scene, 4, 'take', 0, 44);
  const lab36 = wf(scene, 3, 'thirty-six');
  const lab9 = wf(scene, 3, 'nine');
  const qL = pt(g, 3, 3), qR = pt(g, 21, 3), tc = pt(g, 12, c[1] + 0.2);
  const dyl = (s: number) => -lf(s) * 26;
  return (
    <>
      <Fig g={g} q={0}
        pc={{ L: { lift: lf(p1), fade: fd(p1) }, R: { lift: lf(p2), fade: fd(p2) }, T: { lift: lf(p3), fade: fd(p3) } }}>
        <Dot p={Cp} start={cAt} end={L4} color={VIO} />
        <Seg a={M} b={pt(g, 12, g.h)} start={cAt + 4} color={MET} w={5} dash="14 12" dur={20} end={L4} />
        <Seg a={Lp} b={M} start={acrossAt} color={GRN} w={10} end={L4} />
        <Seg a={M} b={Cp} start={legAt} color={GRN} w={10} dur={18} end={L4} />
        <Seg a={Lp} b={Cp} start={slAt} color={GRN} w={10} dur={18} end={L4} />
      </Fig>
      <Dims g={g} top="24" bot="12" lColor={GRN} lAt={wf(scene, 0, 'twelve')} />
      <PL x={vert[0]} y={vert[1]} pill start={wf(scene, 0, 'twelve', 0, 0, 1)} end={L4} size={58} color={GRN}><Tex tex={T`12 - r`} size={58} color={GRN} /></PL>
      <PL x={mid[0]} y={mid[1]} pill start={wf(scene, 0, 'twelve', 0, 0, 2)} end={L4} size={58} color={GRN}><Tex tex={T`12 + r`} size={58} color={GRN} /></PL>
      <PL x={qL[0]} y={qL[1] + dyl(p1)} start={lab36} end={p1} size={56}><Tex tex={T`36\pi`} size={56} /></PL>
      <PL x={qR[0]} y={qR[1] + dyl(p2)} start={lab36} end={p2} size={56}><Tex tex={T`36\pi`} size={56} /></PL>
      <PL x={tc[0]} y={tc[1] + dyl(p3)} start={lab9} end={p3} size={56} color={VIO}><Tex tex={T`9\pi`} size={56} color={VIO} /></PL>
      {/* panel */}
      <EqSplit x={X} y={125} parts={[[T`(12 - r)`, wf(scene, 1, 'other')], [T`+ (12 + r)`, wf(scene, 1, 'add')], [T`= 24`, wf(scene, 1, 'twenty-four')]]} />
      <EqSplit x={X} y={212} parts={[[T`9, 12, 15`, wf(scene, 1, 'nine')], [T`= (3,`, wf(scene, 1, 'three')], [T`4,`, wf(scene, 1, 'four')], [T`5)`, wf(scene, 1, 'five')], [T`\times 3`, wf(scene, 1, 'tripled')]]} />
      <EqSplit x={X} y={304} parts={[[T`12 - r`, wf(scene, 2, 'twelve')], [T`= 9`, wf(scene, 2, 'nine')]]} />
      <EqSplit x={X} y={392} parts={[[T`r =`, wf(scene, 2, 'r', 0, 0, 1)], [T`3`, wf(scene, 2, 'three')]]} size={64} lastColor={OK} color={OK} />
      <EqSplit x={X} y={496} parts={[[T`36\pi`, lab36], [T`+ 36\pi`, wf(scene, 3, 'each')], [T`+ 9\pi`, lab9]]} />
      <EqSplit x={X} y={588} parts={[[T`24 \times 12`, L5], [T`- 36\pi`, p1], [T`- 36\pi`, p2], [T`- 9\pi`, p3]]} size={56} />
      <EqSplit x={X} y={684} size={64} parts={[[T`= 288 -`, at(scene, 5)], [T`81\pi`, wf(scene, 5, 'eighty-one')]]} lastColor={OK} color={OK} />
      <Confetti x={1560} y={380} start={end} seed={9} />
      <Chip x={1560} y={340} center start={wf(scene, 5, 'pi')} color={OK} size={72}><Tex tex={T`288 - 81\pi`} size={72} color="#fff" /></Chip>
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tchAt = wf(scene, 0, 'touching');
  const slide = ease(f, tchAt + 10, 22);
  const R = 150, r = 80;
  const cx1 = 360, cy = 520;
  const cx2 = cx1 + R + r + 120 * (1 - slide);
  const touchX = cx1 + R;
  const joinAt = wf(scene, 0, 'center');
  const radAt = wf(scene, 0, 'radii');
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
        <circle cx={cx1} cy={cy} r={R} fill="#fff" stroke={VIO} strokeWidth={8} />
        <circle cx={cx2} cy={cy} r={r} fill="#fff" stroke={GRN} strokeWidth={8} />
        {f >= joinAt && (
          <g opacity={ease(f, joinAt, 10)}>
            <line x1={cx1} y1={cy} x2={touchX} y2={cy} stroke={VIO} strokeWidth={10} strokeLinecap="round" />
            <line x1={touchX} y1={cy} x2={cx2} y2={cy} stroke={GRN} strokeWidth={10} strokeLinecap="round" />
            <circle cx={cx1} cy={cy} r={11} fill={VIO} />
            <circle cx={cx2} cy={cy} r={11} fill={GRN} />
            <circle cx={touchX} cy={cy} r={12} fill={INK} stroke="#fff" strokeWidth={3} />
          </g>
        )}
      </svg>
      <PL x={(cx1 + touchX) / 2} y={cy - 14} start={radAt} size={60} color={VIO} ay={100}><Tex tex="R" size={60} color={VIO} /></PL>
      <PL x={cx2 + 4} y={cy - 14} start={radAt} size={60} color={GRN} ay={100}><Tex tex="r" size={60} color={GRN} /></PL>
      <PL x={(cx1 + cx2) / 2} y={cy + 240} start={wf(scene, 0, 'added')} size={72} color={INK}><Tex tex={T`R + r`} size={72} /></PL>
      <PL x={900} y={330} ax={0} start={tchAt} size={60} color={INK}>Touching from outside:</PL>
      <PL x={900} y={430} ax={0} start={joinAt} size={60} color={VIO}>center to center</PL>
      <PL x={900} y={520} ax={0} start={wf(scene, 0, 'is')} size={60} color={GRN}>= the two radii added</PL>
      <SignOff start={at(scene, 1, 0.1)} text={(<>Draw a few touching circles of your own<br />and measure them. Have a great week!</>) as unknown as string} />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-center': Center,
  'sol1-pythag': Pythag,
  'sol1-area': Area,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the off-scale figure, grey shading, a purple "?" in the top circle.
export const Thumb: React.FC = () => {
  const g: G = { ox: 130, oy: 560, s: 36, w: 12, h: 13.4, a: 6 };
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['What’s', 'Left', <span key="u" style={{ color: RED }}>Gray?</span>]}>
      <svg width={660} height={640} style={{ overflow: 'visible' }}>
        <FigG g={g} q={1} />
        <g fontWeight={900} fontSize={52} fill={MET} textAnchor="middle" fontFamily="inherit">
          <text x={g.ox + 216} y={g.oy - g.h * g.s - 34}>12</text>
          <text x={g.ox + 108} y={g.oy + 62}>6</text>
          <text x={g.ox + 324} y={g.oy + 62}>6</text>
        </g>
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
