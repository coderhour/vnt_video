import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, fadeUp } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage, type Pt } from '../../lib/grid';
import { NUNITO, PACIFICO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Answer, Confetti } from '../../lib/ui';

export const SLUG = '2026-11-18-squares-in-triangle';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const GRN = C.primary; // square 1
const VIO = C.violet; // square 2, the smaller copy
const AMB = C.amber; // square 3
const BLU = C.blue; // width at a height
const OK = C.green;
const RED = C.red;
const MUTED = C.muted;
const INK = '#333333';
const GREY = '#9aa3ad';
const RX = 880; // right panel left edge

// ---------- geometry ----------
type Geo = { m: (x: number, y: number) => Pt; s: number; W: number; H: number };
const mk = (ox: number, oy: number, s: number, W: number, H: number): Geo => ({ m: (x, y) => [ox + s * x, oy - s * y], s, W, H });
const GM = mk(190, 770, 36, 16, 16); // true scale, main triangle (B (0,0), C (16,0), A (8,16))
const GT = mk(200, 770, 24, 16, 16); // same, smaller (traps, recap)
const GO = mk(170, 770, 1, 640, 480); // OFF-scale (px units): 640 wide, 480 tall, labels still say 16 and 16
const GVO = mk(170, 770, 1, 640, 440); // OFF-scale variant: 640 x 440, labels say 54 and 27
const GV = mk(170, 770, 11.5, 54, 27); // true-scale variant

// off-scale stack: every square wedged in this drawing (side = 4/7 of the room left, in px)
const OFFSQ = (() => {
  const a: { y0: number; y1: number; s: number }[] = [];
  let y = 0;
  for (let k = 0; k < 9; k++) {
    const s = ((480 - y) * 4) / 7;
    a.push({ y0: y, y1: y + s, s });
    y += s;
  }
  return a;
})();
const OFFV = (() => {
  const a: { y0: number; y1: number; s: number }[] = [];
  let y = 0;
  for (let k = 0; k < 3; k++) {
    const s = ((440 - y) * 640) / (440 + 640);
    a.push({ y0: y, y1: y + s, s });
    y += s;
  }
  return a;
})();

// ---------- timing: frame (scene-relative) where a phrase of line i is spoken, from its position in the text ----------
const cue = (sc: Scene, i: number, phrase: string, off = 0): number => {
  const l = sc.lines[i];
  const t = l.text.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim();
  const k = t.indexOf(phrase);
  if (k < 0) throw new Error(`cue "${phrase}" not in "${t}"`);
  return l.from + Math.round(l.frames * (0.03 + 0.9 * (k / t.length))) + off;
};
const pulse = (f: number, s: number, d = 28) => Math.sin(Math.PI * Math.min(1, Math.max(0, (f - s) / d)));

// ---------- small SVG helpers ----------
const Lbl: React.FC<{ p: Pt; text: string; color?: string; size?: number; o?: number; anchor?: 'start' | 'middle' | 'end'; weight?: number }> = ({ p, text, color = INK, size = 48, o = 1, anchor = 'middle', weight = 900 }) =>
  o <= 0 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={weight} fontSize={size} textAnchor={anchor} dominantBaseline="central" paintOrder="stroke" stroke={C.bg} strokeWidth={8} strokeLinejoin="round">
      {text}
    </text>
  );

const Seg: React.FC<{ a: Pt; b: Pt; color: string; w?: number; o?: number; dash?: boolean; p?: number }> = ({ a, b, color, w = 8, o = 1, dash = false, p = 1 }) =>
  o <= 0 || p <= 0 ? null : <line x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * p} y2={a[1] + (b[1] - a[1]) * p} stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash ? '12 10' : undefined} opacity={o} />;

const Dot: React.FC<{ p: Pt; color: string; r?: number; o?: number }> = ({ p, color, r = 11, o = 1 }) => (o <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r} fill={color} opacity={o} />);

// ---------- HTML helpers ----------
const Eq: React.FC<{ x: number; y: number; parts: { node: React.ReactNode; start: number }[]; end?: number; gap?: number }> = ({ x, y, parts, end, gap = 16 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap, opacity: end !== undefined ? fadeTo(f, end, 0, 10) : 1 }}>
      {parts.map((p, i) => (
        <span key={i} style={{ opacity: ease(f, p.start, 12), transform: `translateY(${(1 - ease(f, p.start, 12)) * 16}px)` }}>
          {p.node}
        </span>
      ))}
    </div>
  );
};

const TexRow: React.FC<{ x?: number; y: number; tex: string; start: number; size?: number; color?: string; end?: number }> = ({ x = RX, y, tex, start, size = 58, color, end }) => (
  <Eq x={x} y={y} end={end} parts={[{ start, node: <Tex tex={tex} size={size} color={color} /> }]} />
);

/** A row split into pieces that appear at their own times. `end` fades the whole row. */
const Pieces: React.FC<{ x?: number; y: number; pieces: [string, number][]; size?: number; color?: string; end?: number }> = ({ x = RX, y, pieces, size = 58, color, end }) => (
  <Eq x={x} y={y} end={end} gap={14} parts={pieces.map(([tex, start]) => ({ start, node: <Tex tex={tex} size={size} color={color} /> }))} />
);

const Chip: React.FC<{ x: number; y: number; start: number; color?: string; size?: number; end?: number; children: React.ReactNode }> = ({ x, y, start, color = C.ink, size = 52, end, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y }}>
      <div style={{ background: C.card, border: `5px solid ${color}`, color, borderRadius: 999, padding: '4px 30px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 6px 20px rgba(30,40,80,0.08)', display: 'flex', alignItems: 'center', gap: 14, ...fadeUp(f, start, 10), opacity: ease(f, start, 10) * (end !== undefined ? fadeTo(f, end, 0, 10) : 1) }}>
        {children}
      </div>
    </div>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; start: number; color: string; end?: number; children: React.ReactNode }> = ({ x, y, w, start, color, end, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, background: C.card, borderRadius: 28, padding: '18px 40px', borderLeft: `14px solid ${color}`, fontSize: 52, fontWeight: 800, lineHeight: 1.25, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, start), opacity: ease(f, start, 14) * (end !== undefined ? fadeTo(f, end, 0, 10) : 1) }}>
      {children}
    </div>
  );
};

const CheckMark: React.FC<{ x: number; y: number; start: number; end?: number }> = ({ x, y, start, end }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: ease(f, start, 10) * (end !== undefined ? fadeTo(f, end, 0, 10) : 1), transform: `scale(${0.6 + 0.4 * ease(f, start, 10)})` }}>
      <svg width={64} height={64} viewBox="0 0 54 54">
        <circle cx={27} cy={27} r={27} fill={OK} />
        <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </div>
  );
};

const Cross: React.FC<{ x: number; y: number; start: number; end?: number }> = ({ x, y, start, end }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: ease(f, start, 10) * (end !== undefined ? fadeTo(f, end, 0, 10) : 1), transform: `scale(${0.6 + 0.4 * ease(f, start, 10)})` }}>
      <svg width={64} height={64} viewBox="0 0 54 54">
        <circle cx={27} cy={27} r={27} fill={RED} />
        <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />
      </svg>
    </div>
  );
};

// ---------- the figure ----------
const Tri: React.FC<{ g: Geo; draw?: number; letters?: number; o?: number; lblSize?: number }> = ({ g, draw = 1, letters = 1, o = 1, lblSize = 48 }) => {
  const B = g.m(0, 0);
  const Cc = g.m(g.W, 0);
  const A = g.m(g.W / 2, g.H);
  if (draw <= 0 || o <= 0) return null;
  const d = `M ${B.join(' ')} L ${Cc.join(' ')} L ${A.join(' ')} Z`;
  return (
    <g opacity={o}>
      <path d={d} fill="#fff" fillOpacity={0.6 * Math.min(1, draw * 1.4)} stroke={INK} strokeWidth={7} strokeLinejoin="round" strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - draw} />
      <Lbl p={[A[0], A[1] - 40]} text="A" o={letters} size={lblSize} />
      <Lbl p={[B[0] - 40, B[1] + 6]} text="B" o={letters} size={lblSize} />
      <Lbl p={[Cc[0] + 40, Cc[1] + 6]} text="C" o={letters} size={lblSize} />
    </g>
  );
};

/** Square x0..x1, y0..y1 in the geo's units. `d` = 0..1 drop-in progress. */
const Sq: React.FC<{ g: Geo; x0: number; x1: number; y0: number; y1: number; color: string; o?: number; d?: number; fill?: number; w?: number; dash?: boolean }> = ({ g, x0, x1, y0, y1, color, o = 1, d = 1, fill = 0.35, w = 6, dash = false }) => {
  if (o <= 0 || d <= 0) return null;
  const p0 = g.m(x0, y1);
  const p1 = g.m(x1, y0);
  return (
    <g opacity={o * Math.min(1, d * 2)} transform={`translate(0 ${-(1 - d) * 70})`}>
      <rect x={p0[0]} y={p0[1]} width={p1[0] - p0[0]} height={p1[1] - p0[1]} fill={color} fillOpacity={fill} stroke={color} strokeWidth={w} strokeDasharray={dash ? '12 9' : undefined} strokeLinejoin="round" />
    </g>
  );
};

/** Horizontal blue segment across the triangle at height y, with an optional label above it. */
const Wid: React.FC<{ g: Geo; y: number; o?: number; color?: string; label?: string; lo?: number; w?: number; side?: boolean }> = ({ g, y, o = 1, color = BLU, label, lo = 1, w = 10, side = false }) => {
  if (o <= 0) return null;
  const l = (y * g.W) / 2 / g.H;
  const a = g.m(l, y);
  const b = g.m(g.W - l, y);
  return (
    <g opacity={o}>
      <Seg a={a} b={b} color={color} w={w} />
      <Dot p={a} color={color} r={12} />
      <Dot p={b} color={color} r={12} />
      {label && (side ? <Lbl p={[b[0] + 36, b[1]]} text={label} color={color} o={lo} anchor="start" /> : <Lbl p={[(a[0] + b[0]) / 2, a[1] - 36]} text={label} color={color} o={lo} />)}
    </g>
  );
};

const TICKS = [0, 6, 8, 10, 12, 14, 16];
/** Height ruler left of the triangle; a tick label only shows when its opacity is given. */
const Ruler: React.FC<{ g: Geo; labels?: [number, number][]; o?: number }> = ({ g, labels = [], o = 1 }) => {
  const x = g.m(0, 0)[0] - 62;
  return (
    <g opacity={o}>
      <line x1={x} y1={g.m(0, 0)[1]} x2={x} y2={g.m(0, 16)[1]} stroke={MUTED} strokeWidth={4} />
      {TICKS.map((v) => (
        <line key={v} x1={x - 10} y1={g.m(0, v)[1]} x2={x + 10} y2={g.m(0, v)[1]} stroke={MUTED} strokeWidth={4} />
      ))}
      {labels.map(([v, lo]) => (
        <Lbl key={v} p={[x - 20, g.m(0, v)[1]]} text={String(v)} anchor="end" size={44} color={INK} o={lo} />
      ))}
    </g>
  );
};

/** Bracket left of the ruler from height a to b, with a label. */
const Bk: React.FC<{ g: Geo; a: number; b: number; color: string; label?: string; o?: number; lo?: number; dx?: number }> = ({ g, a, b, color, label, o = 1, lo = 1, dx = 100 }) => {
  if (o <= 0) return null;
  const x = g.m(0, 0)[0] - dx;
  const ya = g.m(0, a)[1];
  const yb = g.m(0, b)[1];
  return (
    <g opacity={o}>
      <path d={`M ${x + 14} ${ya} H ${x} V ${yb} H ${x + 14}`} fill="none" stroke={color} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />
      {label && <Lbl p={[x - 14, (ya + yb) / 2]} text={label} anchor="end" color={color} o={lo} />}
    </g>
  );
};

const HatchDefs: React.FC = () => (
  <defs>
    <pattern id="hatch" width={14} height={14} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
      <line x1={0} y1={0} x2={0} y2={14} stroke={GREY} strokeWidth={4} />
    </pattern>
  </defs>
);
/** Grey hatch over the part of the triangle above height t. */
const Hatch: React.FC<{ g: Geo; t: number; o?: number }> = ({ g, t, o = 1 }) => {
  if (o <= 0) return null;
  const l = (t * g.W) / 2 / g.H;
  const pts = [g.m(l, t), g.m(g.W - l, t), g.m(g.W / 2, g.H)];
  return <polygon points={pts.map((p) => p.join(',')).join(' ')} fill="url(#hatch)" opacity={0.85 * o} />;
};

/** Main-triangle squares at the true size. */
const TSQ = [
  { x0: 4, x1: 12, y0: 0, y1: 8, c: GRN },
  { x0: 6, x1: 10, y0: 8, y1: 12, c: VIO },
  { x0: 7, x1: 9, y0: 12, y1: 14, c: AMB },
];
const TrueSq: React.FC<{ g: Geo; d: [number, number, number]; o?: number; fill?: number }> = ({ g, d, o = 1, fill }) => (
  <>
    {TSQ.map((q, i) => (
      <Sq key={i} g={g} x0={q.x0} x1={q.x1} y0={q.y0} y1={q.y1} color={q.c} d={d[i]} o={o} fill={fill} />
    ))}
  </>
);

// ---------- off-scale figure (before the pause) ----------
const offX = (s: number) => [320 - s / 2, 320 + s / 2] as const;
const OffSquares: React.FC<{ glow?: [number, number, number]; o?: number; lo?: number }> = ({ glow = [0, 0, 0], o = 1 }) => (
  <>
    {OFFSQ.slice(0, 3).map((q, i) => {
      const [x0, x1] = offX(q.s);
      const c = [GRN, VIO, AMB][i];
      return (
        <g key={i}>
          <Sq g={GO} x0={x0} x1={x1} y0={q.y0} y1={q.y1} color={c} o={o} fill={0.35 + 0.35 * glow[i]} w={6 + 5 * glow[i]} />
        </g>
      );
    })}
  </>
);
/** The two slanted sides lit (AB, AC). */
const SideGlow: React.FC<{ g: Geo; o: number }> = ({ g, o }) => {
  if (o <= 0) return null;
  const A = g.m(g.W / 2, g.H);
  return (
    <g opacity={o * 0.55} stroke={BLU} strokeWidth={16} strokeLinecap="round">
      <line x1={g.m(0, 0)[0]} y1={g.m(0, 0)[1]} x2={A[0]} y2={A[1]} />
      <line x1={g.m(g.W, 0)[0]} y1={g.m(g.W, 0)[1]} x2={A[0]} y2={A[1]} />
    </g>
  );
};

const CHOICES = ['12', '14', '15', '16', '24'];
const ChoiceRow: React.FC<{ x: number; y: number; start: (i: number) => number; pl?: (i: number) => number }> = ({ x, y, start, pl }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 16 }}>
      {CHOICES.map((v, i) => {
        const on = pl ? pulse(f, pl(i), 26) : 0;
        return (
          <div key={v} style={{ ...fadeUp(f, start(i), 10), background: C.card, color: C.ink, borderRadius: 18, padding: '6px 20px', display: 'flex', alignItems: 'center', fontSize: 52, fontWeight: 800, boxShadow: on > 0.05 ? `0 0 0 ${5 * on}px ${VIO}` : '0 4px 14px rgba(30,40,80,0.07)', transform: `scale(${1 + 0.07 * on})` }}>
            <span style={{ color: MUTED, fontSize: 36, fontWeight: 800, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {v}
          </div>
        );
      })}
    </div>
  );
};

const Mk: React.FC<{ on: number; bg?: string; children: React.ReactNode }> = ({ on, bg = C.primarySoft, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, on, 18);
  return <span style={{ backgroundImage: `linear-gradient(${bg}, ${bg})`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, padding: '0 4px', fontWeight: p > 0 ? 800 : 600 }}>{children}</span>;
};

const Chime: React.FC<{ at: number }> = ({ at: a }) => (
  <Sequence from={a} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ======================= scenes =======================
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = scene.lines[0];
  const start = cue(scene, 0, 'forever');
  const end = L.from + L.frames;
  const ghosts = OFFSQ.slice(3, 9);
  const topY = GO.m(0, 480)[1];
  const lineO = ease(f, cue(scene, 0, 'they would never'), 10);
  const pr = pulse(f, cue(scene, 0, 'reach the top'), 40);
  return (
    <Stage>
      <Tri g={GO} draw={ease(f, 0, 16)} letters={ease(f, 8, 10)} />
      <OffSquares o={ease(f, 6, 12)} />
      {ghosts.map((q, i) => {
        const t0 = start + Math.round(((end - start) * 0.75 * i) / ghosts.length);
        const p = ease(f, t0, 8);
        const [x0, x1] = offX(q.s);
        return <Sq key={i} g={GO} x0={x0} x1={x1} y0={q.y0} y1={q.y1} color={GREY} fill={0.3} w={4} d={p} o={0.9} dash />;
      })}
      <line x1={GO.m(-60, 0)[0]} y1={topY} x2={GO.m(700, 0)[0]} y2={topY} stroke={RED} strokeWidth={7} strokeDasharray="2 14" strokeLinecap="round" opacity={lineO * (0.6 + 0.4 * pr)} />
      <Lbl p={[GO.m(720, 0)[0], topY]} text="top" color={RED} size={56} anchor="start" o={lineO} />
    </Stage>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const g = (i: number) => pulse(f, i === 0 ? cue(scene, 2, 'bottom') : s(3, 0.1 + (i - 1) * 0.4), 45);
  const lblO = ease(f, cue(scene, 1, 'base B C'), 10);
  const hO = ease(f, cue(scene, 1, 'and height'), 10);
  const cornersO = ease(f, cue(scene, 4, 'two top corners'), 10);
  const sideO = ease(f, cue(scene, 4, 'slanted'), 12);
  const bx = GO.m(0, 0)[0] - 85;
  return (
    <>
      <Stage>
        <Tri g={GO} letters={1} />
        <Seg a={GO.m(320, 0)} b={GO.m(320, 480)} color={MUTED} w={4} dash o={hO} />
        <OffSquares glow={[g(0), g(1), g(2)]} />
        <SideGlow g={GO} o={sideO * (0.6 + 0.4 * pulse(f, cue(scene, 4, 'slanted'), 40))} />
        {OFFSQ.slice(0, 3).map((q, i) => {
          const [x0, x1] = offX(q.s);
          return (
            <g key={i}>
              <Dot p={GO.m(x0, q.y1)} color={INK} o={cornersO} />
              <Dot p={GO.m(x1, q.y1)} color={INK} o={cornersO} />
            </g>
          );
        })}
        <Lbl p={[GO.m(320, 0)[0], GO.m(0, 0)[1] + 46]} text="16" o={lblO} />
        <path d={`M ${bx + 14} ${GO.m(0, 0)[1]} H ${bx} V ${GO.m(0, 480)[1]} H ${bx + 14}`} fill="none" stroke={INK} strokeWidth={7} strokeLinecap="round" opacity={hO} />
        <Lbl p={[bx - 14, (GO.m(0, 0)[1] + GO.m(0, 480)[1]) / 2]} text="16" anchor="end" o={hO} />
      </Stage>
      <div style={{ position: 'absolute', left: RX, top: 110, width: 980, background: C.card, borderRadius: 30, padding: '22px 38px', fontSize: 44, fontWeight: 600, lineHeight: 1.36, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 2) }}>
        Triangle ABC has <Mk on={s(1, 0.2)}>base BC = 16, and height 16</Mk>. Three squares are stacked inside. <Mk on={s(2, 0.2)}>The bottom one sits on BC</Mk>, and <Mk on={s(3, 0.2)} bg={C.violetSoft}>each other square sits on the square below it</Mk>. <Mk on={s(4, 0.3)} bg="rgba(60,131,246,0.2)">Each square's two top corners touch the slanted sides AB and AC.</Mk> What is the <Mk on={s(5, 0.1)} bg="rgba(245,159,10,0.28)">total height of the stack</Mk>?
      </div>
      <ChoiceRow x={RX} y={690} start={(i) => 4 + i * 3} pl={(i) => cue(scene, 5, ['Twelve', 'fourteen', 'fifteen', 'sixteen,', 'twenty-four'][i])} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const arrO = ease(f, cue(scene, 0, 'wedged'), 12);
  const qO = ease(f, cue(scene, 0, 'We add'), 12);
  return (
    <>
      <Stage>
        <Tri g={GO} />
        <Seg a={GO.m(320, 0)} b={GO.m(320, 480)} color={MUTED} w={4} dash o={1} />
        <OffSquares />
        <SideGlow g={GO} o={0.3 * arrO} />
        {OFFSQ.slice(0, 3).map((q, i) => {
          const [x0, x1] = offX(q.s);
          const a = GO.m(x0, q.y1);
          const b = GO.m(x1, q.y1);
          const head = (p: Pt, dir: number) => <path d={`M ${p[0] + dir * 20} ${p[1] - 14} L ${p[0]} ${p[1]} L ${p[0] + dir * 20} ${p[1] + 14}`} fill="none" stroke={BLU} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />;
          return (
            <g key={i} opacity={arrO}>
              <Seg a={[a[0] - 6, a[1]]} b={[a[0] - 44, a[1]]} color={BLU} w={6} />
              <g transform="translate(-44 0)">{head([a[0] + 0, a[1]], 1)}</g>
              <Seg a={[b[0] + 6, b[1]]} b={[b[0] + 44, b[1]]} color={BLU} w={6} />
              <g transform="translate(44 0)">{head([b[0], b[1]], -1)}</g>
              <Lbl p={GO.m(320, (q.y0 + q.y1) / 2)} text="?" size={i === 2 ? 40 : 60} o={qO} color={INK} />
            </g>
          );
        })}
      </Stage>
      <Chip x={RX} y={220} start={cue(scene, 0, 'wedged')} color={BLU} size={56}>
        wedged in tight
      </Chip>
      <TexRow y={380} tex={String.raw`? + ? + ? = \text{stack}`} start={cue(scene, 0, 'We add')} size={74} />
    </>
  );
};

const Try1: SceneComponent = ({ scene }) => (
  <>
    <Stage>
      <Tri g={GO} />
      <OffSquares />
    </Stage>
    <ChoiceRow x={RX} y={170} start={() => -30} />
    <Countdown scene={scene} seconds={5} x={1380} y={580} tick={TICK} />
  </>
);

// ---- Solution 1 ----
const Width: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const cross = ease(f, 0, 14);
  const slideFrom = cue(scene, 2, 'It shrinks');
  const slideTo = cue(scene, 2, 'So it gets');
  const heights = [0, 3, 6, 9, 12, 15, 16];
  const k = Math.min(heights.length - 1, Math.max(0, Math.floor(((f - slideFrom) / (slideTo - slideFrom)) * heights.length)));
  const segH = f < slideFrom ? 0 : heights[k];
  const segO = ease(f, cue(scene, 0, 'how wide'), 10) * (1 - ease(f, s(3, 0.15), 8)) * (segH >= 16 ? 0.4 : 1);
  const sixO = ease(f, cue(scene, 1, 'sixteen up'), 10);
  return (
    <>
      <Stage>
        <Tri g={GO} o={1 - cross} />
        <Tri g={GM} draw={1} o={cross} />
        <Ruler g={GM} o={cross} labels={[[16, sixO]]} />
        <Wid g={GM} y={segH} o={segO * cross} />
        <Lbl p={[GM.m(8, 0)[0], GM.m(0, 0)[1] + 46]} text="16" o={ease(f, cue(scene, 1, 'sixteen wide'), 10) * (1 - ease(f, s(2, 0.05), 8))} color={BLU} />
        <Dot p={GM.m(8, 16)} color={BLU} r={14} o={ease(f, cue(scene, 1, 'At the top point A'), 10)} />
        <Lbl p={[GM.m(8, 16)[0] + 50, GM.m(8, 16)[1] + 4]} text="0" color={BLU} anchor="start" o={ease(f, cue(scene, 1, 'the width is zero'), 10)} />
      </Stage>
      <TexRow y={200} tex={String.raw`\dfrac{16}{16} = 1 \text{ narrower per unit up}`} start={cue(scene, 2, 'sixteen units over')} end={s(3, 0.05)} size={54} />
      <TexRow y={380} tex={String.raw`\text{width} = 16 - \text{height}`} start={cue(scene, 2, 'one unit narrower')} end={s(3, 0.05)} />
      <TexRow y={260} tex={String.raw`\text{side} = \text{width at its top}`} start={cue(scene, 3, 'its side equals')} size={62} color={GRN} />
    </>
  );
};

const Guess: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const e1 = s(1, 0);
  const e2 = s(2, 0);
  const e3 = s(3, 0);
  const sq6 = ease(f, cue(scene, 0, 'six'), 10) * (1 - ease(f, e2, 8));
  const sq10 = ease(f, cue(scene, 2, 'Try ten'), 10) * (1 - ease(f, e3, 8));
  const sq8 = ease(f, cue(scene, 3, 'Try eight'), 10);
  const w6 = ease(f, cue(scene, 1, 'At height six'), 10) * (1 - ease(f, e2, 8));
  const w10 = ease(f, cue(scene, 2, 'At height ten'), 10) * (1 - ease(f, e3, 8));
  const w8 = ease(f, cue(scene, 3, 'At height eight'), 10);
  const corner6 = ease(f, cue(scene, 1, 'corners miss'), 10) * (1 - ease(f, e2, 8));
  const poke = ease(f, cue(scene, 2, 'pokes out'), 10) * (1 - ease(f, e3, 8));
  const rowEnd = (e: number) => e + 0;
  return (
    <>
      <Stage>
        <Tri g={GM} />
        <Ruler g={GM} />
        <Sq g={GM} x0={5} x1={11} y0={0} y1={6} color={RED} o={sq6} />
        <Wid g={GM} y={6} o={w6} />
        <Seg a={GM.m(3, 6)} b={GM.m(5, 6)} color={RED} w={12} o={corner6} />
        <Seg a={GM.m(11, 6)} b={GM.m(13, 6)} color={RED} w={12} o={corner6} />
        <Sq g={GM} x0={3} x1={13} y0={0} y1={10} color={RED} o={sq10} />
        <Wid g={GM} y={10} o={w10} />
        <Seg a={GM.m(3, 6)} b={GM.m(3, 10)} color={RED} w={12} o={poke} />
        <Seg a={GM.m(13, 6)} b={GM.m(13, 10)} color={RED} w={12} o={poke} />
        <Dot p={GM.m(3, 10)} color={RED} r={14} o={poke} />
        <Dot p={GM.m(13, 10)} color={RED} r={14} o={poke} />
        <Sq g={GM} x0={4} x1={12} y0={0} y1={8} color={GRN} o={sq8} />
        <Wid g={GM} y={8} o={w8} />
        <Lbl p={GM.m(8, 4)} text="8" size={64} color={GRN} o={ease(f, cue(scene, 3, 'Eight!'), 10)} />
      </Stage>
      <TexRow y={150} tex={String.raw`\text{width} = 16 - \text{height}`} start={-30} size={48} color={MUTED} />
      <Chip x={RX} y={250} start={cue(scene, 0, 'Try a side')} color={RED} end={e1}>
        try 6
      </Chip>
      <TexRow y={360} tex={String.raw`16 - 6 = 10`} start={cue(scene, 1, 'sixteen minus six')} end={e2} />
      <Eq x={RX} y={490} end={e2} parts={[{ start: cue(scene, 1, 'too wide'), node: <Tex tex="10 > 6" size={58} color={RED} /> }]} />
      <Cross x={RX + 300} y={494} start={cue(scene, 1, 'too wide')} end={e2} />
      <Cross x={RX + 300} y={494} start={cue(scene, 2, 'only six')} end={e3} />
      <Chip x={RX} y={250} start={cue(scene, 2, 'Try ten') - 2} color={RED} end={rowEnd(e3)}>
        try 10
      </Chip>
      <TexRow y={360} tex={String.raw`16 - 10 = 6`} start={cue(scene, 2, 'sixteen minus ten')} end={e3} />
      <Eq x={RX} y={490} end={e3} parts={[{ start: cue(scene, 2, 'only six'), node: <Tex tex="6 < 10" size={58} color={RED} /> }]} />
      <Chip x={RX} y={250} start={cue(scene, 3, 'Try eight') - 2} color={GRN}>
        try 8
      </Chip>
      <Pieces y={360} pieces={[[String.raw`16 - 8`, cue(scene, 3, 'sixteen minus eight')], [String.raw`= 8`, cue(scene, 3, 'Eight!')]]} />
      <CheckMark x={RX + 360} y={360} start={cue(scene, 3, 'A perfect')} />
    </>
  );
};

const Stack: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const d2 = ease(f, s(2, 0.03), 16);
  const d3 = ease(f, s(4, 0.03), 16);
  const ans = cue(scene, 5, 'tall');
  const brk = ease(f, ans, 14);
  return (
    <>
      <Stage>
        <Tri g={GM} />
        <Ruler g={GM} labels={[[8, ease(f, cue(scene, 0, 'height eight'), 10)], [12, ease(f, cue(scene, 2, 'twelve.'), 10)], [14, ease(f, cue(scene, 4, 'fourteen,'), 10)]]} />
        <TrueSq g={GM} d={[1, d2, d3]} />
        <Lbl p={GM.m(8, 4)} text="8" size={64} color={GRN} />
        <Lbl p={GM.m(8, 10)} text="4" size={56} color={VIO} o={ease(f, cue(scene, 2, 'It fits'), 10)} />
        <Lbl p={GM.m(8, 13)} text="2" size={40} color={AMB} o={ease(f, cue(scene, 4, 'Perfect again'), 10)} />
        <Wid g={GM} y={8} o={ease(f, cue(scene, 0, 'There, the triangle'), 10) * (1 - ease(f, s(1, 0.5), 8))} label="8" lo={ease(f, cue(scene, 0, 'eight wide'), 10)} />
        <Wid g={GM} y={12} o={ease(f, cue(scene, 2, 'The width there'), 10) * (1 - ease(f, s(4, 0.05), 8))} label="4" lo={ease(f, cue(scene, 2, 'four. It fits'), 10)} />
        <Wid g={GM} y={14} side o={ease(f, cue(scene, 4, 'the width there'), 10) * (1 - ease(f, s(5, 0.05), 8))} label="2" lo={ease(f, cue(scene, 4, 'two. Perfect'), 10)} />
        <Bk g={GM} a={0} b={14} color={OK} o={brk} dx={140} />
      </Stage>
      <TexRow y={190} tex={String.raw`\tfrac12 \text{ of } 8 = 4`} start={cue(scene, 1, 'half of eight')} end={s(2, 0.0)} />
      <TexRow y={190} tex={String.raw`8 + 4 = 12`} start={cue(scene, 2, 'eight plus four')} end={s(3, 0.0)} />
      <TexRow y={310} tex={String.raw`16 - 12 = 4`} start={cue(scene, 2, 'sixteen minus twelve')} end={s(3, 0.0)} />
      <CheckMark x={RX + 440} y={316} start={cue(scene, 2, 'It fits')} end={s(3, 0.0)} />
      <TexRow y={190} tex={String.raw`\tfrac12 \text{ of } 4 = 2`} start={cue(scene, 3, 'Half of four')} end={s(4, 0.0)} />
      <TexRow y={190} tex={String.raw`12 + 2 = 14`} start={cue(scene, 4, 'Its top')} end={s(5, 0.0)} />
      <TexRow y={310} tex={String.raw`16 - 14 = 2`} start={cue(scene, 4, 'sixteen minus fourteen')} end={s(5, 0.0)} />
      <CheckMark x={RX + 440} y={316} start={cue(scene, 4, 'Perfect again')} end={s(5, 0.0)} />
      <Pieces y={260} size={84} pieces={[['8', cue(scene, 5, 'eight')], ['+\\,4', cue(scene, 5, 'plus four')], ['+\\,2', cue(scene, 5, 'plus two')], ['= 14', ans]]} color={undefined} />
      <Confetti x={1650} y={640} start={ans} seed={7} />
      <Answer x={1650} y={640} value="14" start={ans} chime={CHIME} />
    </>
  );
};

// ---- Solution 2 ----
const Copies: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const tri = [GM.m(4, 8), GM.m(12, 8), GM.m(8, 16)];
  const triPts = tri.map((p) => p.join(',')).join(' ');
  const triO = ease(f, cue(scene, 0, 'the triangle left'), 14);
  const A = GM.m(8, 16);
  const gp = ease(f, cue(scene, 2, 'The big'), 36) * (1 - ease(f, s(3, 0.0), 8));
  const sc = 1 - 0.5 * gp;
  const bigPts = [GM.m(0, 0), GM.m(16, 0), GM.m(8, 16)].map((p) => p.join(',')).join(' ');
  const d2 = ease(f, cue(scene, 3, 'Each square'), 16);
  const d3 = ease(f, cue(scene, 3, 'four'), 16);
  return (
    <>
      <Stage>
        <Tri g={GM} />
        <Ruler g={GM} />
        <polygon points={triPts} fill={VIO} fillOpacity={0.12 * triO} stroke={VIO} strokeWidth={7} strokeDasharray="14 10" strokeLinejoin="round" opacity={triO} />
        <Sq g={GM} x0={4} x1={12} y0={0} y1={8} color={GRN} />
        <Lbl p={GM.m(8, 4)} text="8" size={64} color={GRN} o={ease(f, cue(scene, 3, 'eight, four'), 10)} />
        <Sq g={GM} x0={6} x1={10} y0={8} y1={12} color={VIO} d={d2} />
        <Sq g={GM} x0={7} x1={9} y0={12} y1={14} color={AMB} d={d3} />
        <Lbl p={GM.m(8, 10)} text="4" size={56} color={VIO} o={ease(f, cue(scene, 3, 'four, two'), 10)} />
        <Lbl p={GM.m(8, 13)} text="2" size={40} color={AMB} o={ease(f, cue(scene, 3, 'two.'), 10)} />
        <Lbl p={[GM.m(12, 8)[0] + 36, GM.m(12, 8)[1]]} text="8" color={VIO} o={ease(f, cue(scene, 1, 'eight wide'), 10) * (1 - ease(f, s(3, 0.0), 8))} anchor="start" />
        <Seg a={GM.m(8, 8)} b={GM.m(8, 16)} color={VIO} w={5} dash o={ease(f, cue(scene, 1, 'Its height'), 12) * (1 - ease(f, s(3, 0.0), 8))} />
        <Lbl p={[GM.m(8, 10.8)[0] + 22, GM.m(8, 10.8)[1]]} text="8" color={VIO} anchor="start" o={ease(f, cue(scene, 1, 'also eight'), 10) * (1 - ease(f, s(3, 0.0), 8))} />
        <g transform={`translate(${A[0]} ${A[1]}) scale(${sc}) translate(${-A[0]} ${-A[1]})`} opacity={gp * 0.9}>
          <polygon points={bigPts} fill={GREY} fillOpacity={0.12} stroke={GREY} strokeWidth={6} strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
        </g>
      </Stage>
      <TexRow y={200} tex={String.raw`16 - 8 = 8`} start={cue(scene, 1, 'sixteen minus eight')} end={s(2, 0.0)} />
      <Eq x={RX} y={170} end={s(3, 0.0)} parts={[{ start: cue(scene, 2, 'sixteen by sixteen'), node: <Tex tex={String.raw`\text{big: } 16 \times 16`} size={58} /> }]} />
      <Eq x={RX} y={280} end={s(3, 0.0)} parts={[{ start: cue(scene, 2, 'eight by eight'), node: <Tex tex={String.raw`\text{small: } 8 \times 8`} size={58} color={VIO} /> }]} />
      <Chip x={RX} y={410} start={cue(scene, 2, 'Same shape')} color={VIO} end={s(3, 0.0)}>
        same shape, half the size
      </Chip>
      <Pieces y={230} size={70} pieces={[['8', cue(scene, 3, 'eight, four')], [String.raw`\xrightarrow{\div 2} 4`, cue(scene, 3, 'four, two')], [String.raw`\xrightarrow{\div 2} 2`, cue(scene, 3, 'two.')]]} />
    </>
  );
};

const Gap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const t8 = cue(scene, 1, 'Then eight');
  const t4 = cue(scene, 1, 'then four');
  const t2 = cue(scene, 1, 'just two', 24);
  // squares in L1: all three, then L2: fade, drop again one at a time
  const dd = (a: number) => ease(f, a, 14);
  const first = f < s(1, 0);
  const d1 = first ? 1 : dd(t8);
  const d2 = first ? 1 : dd(t4);
  const d3 = first ? 1 : dd(t2);
  // hatch top
  const topT = f < s(1, 0) ? 14 : f < t8 ? 0 : f < t4 ? 8 : f < t2 ? 12 : 14;
  const hatchO = f < s(1, 0) ? ease(f, cue(scene, 0, 'the gap'), 12) * (0.6 + 0.4 * pulse(f, cue(scene, 0, 'the gap'), 40)) : 1;
  const l4a = cue(scene, 3, 'one,');
  const l4b = cue(scene, 3, 'a half');
  const l4c = cue(scene, 3, 'a quarter');
  const l4d = cue(scene, 3, 'never closes');
  const inL4 = f >= s(3, 0);
  const topL4 = f < l4a ? 14 : f < l4b ? 15 : f < l4c ? 15.5 : 15.75;
  const hatchT = inL4 ? topL4 : topT;
  // gap counter on the ruler bracket
  let cLabel = '';
  let cO = 0;
  if (!inL4) {
    if (f >= cue(scene, 1, 'Sixteen left')) {
      cLabel = f >= t2 ? '2' : f >= t4 ? '4' : f >= t8 ? '8' : '16';
      cO = 1;
    }
  } else {
    cLabel = f >= l4d ? '…' : f >= l4c ? '¼' : f >= l4b ? '½' : f >= l4a ? '1' : '2';
    cO = 1 - ease(f, l4c + 30, 10);
  }
  const cTop = f < t8 ? 0 : f < t4 ? 8 : f < t2 ? 12 : 14;
  const bTop = inL4 ? topL4 : cTop;
  const g4 = [ease(f, l4a, 12), ease(f, l4b, 12), ease(f, l4c, 12)];
  return (
    <>
      <Stage>
        <HatchDefs />
        <Tri g={GM} />
        <Ruler g={GM} />
        <Hatch g={GM} t={hatchT} o={hatchO} />
        <TrueSq g={GM} d={[d1, d2, d3]}  />
        <Sq g={GM} x0={7.5} x1={8.5} y0={14} y1={15} color={GREY} fill={0.35} dash d={g4[0]} w={4} />
        <Sq g={GM} x0={7.75} x1={8.25} y0={15} y1={15.5} color={GREY} fill={0.35} dash d={g4[1]} w={3} />
        <Sq g={GM} x0={7.875} x1={8.125} y0={15.5} y1={15.75} color={GREY} fill={0.35} dash d={g4[2]} w={3} />
        <Bk g={GM} a={bTop} b={16} color={RED} label={cLabel} o={cO} lo={1} dx={100} />
        <Lbl p={[GM.m(9.4, 15)[0], GM.m(9.4, 15)[1]]} text="gap" color={GREY} anchor="start" o={ease(f, cue(scene, 0, 'the gap'), 10) * (1 - ease(f, s(1, 0.0), 8))} />
      </Stage>
      <TexRow y={230} tex={String.raw`16 - 2 = 14`} start={cue(scene, 2, 'sixteen minus two')} end={s(3, 0.0)} />
      <CheckMark x={RX + 400} y={236} start={cue(scene, 2, 'Fourteen again')} end={s(3, 0.0)} />
      <Card x={RX} y={220} w={960} color={VIO} start={cue(scene, 4, 'When the leftover')}>
        leftover triangle = smaller copy
      </Card>
      <Card x={RX} y={380} w={960} color={GRN} start={cue(scene, 4, 'One step')}>
        one step gives every square
      </Card>
    </>
  );
};

// ---- Traps ----
const TrapCard: React.FC<{ y: number; start: number; end: number; title: React.ReactNode; sub: React.ReactNode }> = ({ y, start, end, title, sub }) => (
  <Card x={760} y={y} w={1060} color={RED} start={start} end={end}>
    <div style={{ fontSize: 58 }}>{title}</div>
    <div style={{ fontSize: 42, fontWeight: 700, color: MUTED }}>{sub}</div>
  </Card>
);

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const L = (i: number) => s(i, 0);
  const sq3 = 1 - ease(f, L(1), 8) * (1 - ease(f, L(2), 8));
  const sq4 = ease(f, cue(scene, 2, 'a fourth'), 14) * (1 - ease(f, L(3), 8));
  const l4 = ease(f, L(3), 10) * (1 - ease(f, L(4), 8));
  const l5 = ease(f, L(4), 10) * (1 - ease(f, L(5), 8));
  const hab = ease(f, L(5), 12);
  const l2 = ease(f, L(1), 10) * (1 - ease(f, L(2), 8));
  const norm = 1 - l5; // the normal three squares fade out for the 8 + 8 + 8 picture
  const cardEnd = L(5);
  return (
    <>
      <Stage>
        <HatchDefs />
        <Tri g={GT} />
        <Sq g={GT} x0={4} x1={12} y0={0} y1={8} color={GRN} o={norm} />
        <Sq g={GT} x0={6} x1={10} y0={8} y1={12} color={VIO} o={norm} />
        <Sq g={GT} x0={7} x1={9} y0={12} y1={14} color={AMB} o={norm * sq3} />
        <Bk g={GT} a={0} b={12} color={RED} label="12" o={l2} dx={85} />
        <Sq g={GT} x0={7.5} x1={8.5} y0={14} y1={15} color={RED} o={sq4} fill={0.45} />
        <Hatch g={GT} t={14} o={l4} />
        <Bk g={GT} a={0} b={16} color={RED} label="16" o={l4} dx={85} />
        <Lbl p={[GT.m(9.4, 15)[0], GT.m(9.4, 15)[1]]} text="gap" color={GREY} anchor="start" o={ease(f, cue(scene, 3, 'a gap'), 10) * l4} />
        <Sq g={GT} x0={4} x1={12} y0={0} y1={8} color={RED} o={l5} fill={0.3} />
        <Sq g={GT} x0={4} x1={12} y0={8} y1={16} color={RED} o={l5} fill={0.3} d={ease(f, cue(scene, 4, 'three times'), 12)} />
        <Sq g={GT} x0={4} x1={12} y0={16} y1={24} color={RED} o={l5} fill={0.3} d={ease(f, cue(scene, 4, 'three times') + 8, 12)} />
        <Wid g={GT} y={8} o={hab * 0.9} />
      </Stage>
      <TrapCard y={130} start={cue(scene, 1, 'Twelve')} end={cardEnd} title="A   12 = 8 + 4" sub="stopped after 2 squares" />
      <TrapCard
        y={310}
        start={cue(scene, 2, 'Fifteen')}
        end={cardEnd}
        title="C   15 = 8 + 4 + 2 + 1"
        sub={
          <>
            4th square: <Tex tex={String.raw`\tfrac12 \text{ of } 2 = 1`} size={44} />, but only 3 squares
          </>
        }
      />
      <TrapCard y={490} start={cue(scene, 3, 'Sixteen')} end={cardEnd} title="D   16 = the height" sub="there's always a gap" />
      <TrapCard y={650} start={cue(scene, 4, 'Twenty-four')} end={cardEnd} title="E   24 = 8 + 8 + 8" sub="no square ever shrank" />
      <Card x={RX - 120} y={330} w={1040} color={GRN} start={cue(scene, 5, 'ask how wide')}>
        After each square: how wide is it up there?
      </Card>
    </>
  );
};

// ---- Variant ----
const VOff: React.FC<{ a: number; b: number }> = ({ a, b }) => {
  const bx = GVO.m(0, 0)[0] - 85;
  return (
    <Stage>
      <Tri g={GVO} />
      {OFFV.map((q, i) => {
        const x0 = 320 - q.s / 2;
        return <Sq key={i} g={GVO} x0={x0} x1={x0 + q.s} y0={q.y0} y1={q.y1} color={[GRN, VIO, AMB][i]} fill={0.35} />;
      })}
      <Lbl p={[GVO.m(320, 0)[0], GVO.m(0, 0)[1] + 46]} text="54" o={a} />
      <path d={`M ${bx + 14} ${GVO.m(0, 0)[1]} H ${bx} V ${GVO.m(0, 440)[1]} H ${bx + 14}`} fill="none" stroke={INK} strokeWidth={7} strokeLinecap="round" opacity={b} />
      <Lbl p={[bx - 14, (GVO.m(0, 0)[1] + GVO.m(0, 440)[1]) / 2]} text="27" anchor="end" o={b} />
    </Stage>
  );
};

const VCard: React.FC<{ y: number; start: number; marks?: [number, number] }> = ({ y, start, marks = [-999, -999] }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: RX, top: y, width: 960, background: C.card, borderRadius: 30, padding: '22px 38px', fontSize: 46, fontWeight: 600, lineHeight: 1.36, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, start) }}>
      This wider triangle has <Mk on={marks[0]}>base 54, and height 27</Mk>. Three squares are stacked inside, with their top corners on the slanted sides. <Mk on={marks[1]} bg="rgba(245,159,10,0.28)">How tall is the stack?</Mk>
    </div>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  return (
    <>
      <VOff a={ease(f, cue(scene, 0, 'base fifty-four'), 10)} b={ease(f, cue(scene, 0, 'height twenty-seven'), 10)} />
      <VCard y={110} start={2} marks={[s(0, 0.4), s(1, 0.3)]} />
    </>
  );
};

const Try2: SceneComponent = ({ scene }) => (
  <>
    <VOff a={1} b={1} />
    <VCard y={110} start={-30} />
    <Countdown scene={scene} seconds={5} x={1400} y={660} tick={TICK} />
  </>
);

const VAns: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const A = GV.m(27, 27);
  const e = (i: number) => s(i, 0);
  const red = ease(f, cue(scene, 1, 'Try a side'), 10) * (1 - ease(f, e(2), 8));
  const grn = ease(f, cue(scene, 2, 'Try eighteen'), 10);
  const triO = ease(f, cue(scene, 3, 'Above it'), 14);
  const gp = ease(f, cue(scene, 4, 'shrank'), 36) * (1 - ease(f, e(5), 8));
  const sc = 1 - (2 / 3) * gp;
  const big = [GV.m(0, 0), GV.m(54, 0), GV.m(27, 27)].map((p) => p.join(',')).join(' ');
  const small = [GV.m(18, 18), GV.m(36, 18), GV.m(27, 27)].map((p) => p.join(',')).join(' ');
  const d2 = ease(f, cue(scene, 5, 'one third'), 16);
  const d3 = ease(f, cue(scene, 5, 'six'), 16);
  const ans = cue(scene, 6, 'tall');
  return (
    <>
      <Stage>
        <Tri g={GV} lblSize={44} />
        <Sq g={GV} x0={17} x1={37} y0={0} y1={20} color={RED} o={red} />
        <Wid g={GV} y={20} o={red * ease(f, cue(scene, 1, 'Fifty-four minus forty'), 10)} />
        <Sq g={GV} x0={18} x1={36} y0={0} y1={18} color={GRN} o={grn} />
        <Wid g={GV} y={18} o={grn * ease(f, cue(scene, 2, 'is eighteen'), 10)} />
        <polygon points={small} fill={VIO} fillOpacity={0.12 * triO} stroke={VIO} strokeWidth={6} strokeDasharray="12 9" strokeLinejoin="round" opacity={triO} />
        <Lbl p={[GV.m(27, 18)[0] - 60, GV.m(27, 18)[1] + 36]} text="18" color={VIO} o={ease(f, cue(scene, 3, 'eighteen wide'), 10) * (1 - ease(f, e(4), 8))} size={44} />
        <Seg a={GV.m(27, 18)} b={GV.m(27, 27)} color={VIO} w={5} dash o={ease(f, cue(scene, 3, 'twenty-seven minus'), 12) * (1 - ease(f, e(4), 8))} />
        <Lbl p={[GV.m(27, 22.5)[0] + 14, GV.m(27, 22.5)[1]]} text="9" color={VIO} anchor="start" size={44} o={ease(f, cue(scene, 3, 'nine'), 10) * (1 - ease(f, e(4), 8))} />
        <g transform={`translate(${A[0]} ${A[1]}) scale(${sc}) translate(${-A[0]} ${-A[1]})`} opacity={gp * 0.9}>
          <polygon points={big} fill={GREY} fillOpacity={0.12} stroke={GREY} strokeWidth={5} strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
        </g>
        <Sq g={GV} x0={24} x1={30} y0={18} y1={24} color={VIO} d={d2} />
        <Sq g={GV} x0={26} x1={28} y0={24} y1={26} color={AMB} d={d3} />
      </Stage>
      <TexRow y={190} tex={String.raw`\dfrac{54}{27} = 2 \text{ narrower per unit up}`} start={cue(scene, 0, 'fifty-four over')} end={e(1)} size={52} />
      <TexRow y={370} tex={String.raw`\text{width} = 54 - 2 \times \text{height}`} start={cue(scene, 0, 'two per unit')} end={e(1)} size={54} />
      <TexRow y={190} tex={String.raw`2 \times 20 = 40`} start={cue(scene, 1, 'two times twenty')} end={e(2)} />
      <TexRow y={310} tex={String.raw`54 - 40 = 14`} start={cue(scene, 1, 'Fifty-four minus forty')} end={e(2)} />
      <Eq x={RX} y={430} end={e(2)} parts={[{ start: cue(scene, 1, 'Too narrow'), node: <Tex tex="14 < 20" size={58} color={RED} /> }]} />
      <Cross x={RX + 330} y={440} start={cue(scene, 1, 'Too narrow')} end={e(2)} />
      <TexRow y={190} tex={String.raw`2 \times 18 = 36`} start={cue(scene, 2, 'two times eighteen')} end={e(3)} />
      <TexRow y={310} tex={String.raw`54 - 36 = 18`} start={cue(scene, 2, 'thirty-six, is')} end={e(3)} />
      <CheckMark x={RX + 440} y={316} start={cue(scene, 2, 'A perfect')} end={e(3)} />
      <TexRow y={220} tex={String.raw`27 - 18 = 9`} start={cue(scene, 3, 'twenty-seven minus')} end={e(4)} />
      <Eq x={RX} y={200} end={e(5)} parts={[{ start: cue(scene, 4, 'Fifty-four by'), node: <Tex tex={String.raw`54 \times 27 \to 18 \times 9`} size={60} /> }]} />
      <Chip x={RX} y={340} start={cue(scene, 4, 'Same shape')} color={VIO} end={e(5)}>
        same shape, <Tex tex={String.raw`\tfrac13`} size={52} /> the size
      </Chip>
      <Pieces y={240} size={68} pieces={[['18', cue(scene, 5, 'one third')], [String.raw`\xrightarrow{\div 3} 6`, cue(scene, 5, 'then six')], [String.raw`\xrightarrow{\div 3} 2`, cue(scene, 5, 'then two')]]} end={e(6)} />
      <Pieces y={230} size={80} pieces={[['18', cue(scene, 6, 'Eighteen')], ['+\\,6', cue(scene, 6, 'plus six')], ['+\\,2', cue(scene, 6, 'plus two')], ['= 26', ans]]} />
      <Confetti x={1650} y={640} start={ans} seed={13} />
      <Answer x={1650} y={640} value="26" start={ans} chime={CHIME} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const small = [GT.m(4, 8), GT.m(12, 8), GT.m(8, 16)].map((p) => p.join(',')).join(' ');
  return (
    <>
      <Stage>
        <Tri g={GT} />
        <TrueSq g={GT} d={[1, 1, 1]} />
        <Wid g={GT} y={8} o={ease(f, cue(scene, 0, 'as wide'), 10)} />
        <polygon points={small} fill={VIO} fillOpacity={0.1} stroke={VIO} strokeWidth={6} strokeDasharray="12 9" strokeLinejoin="round" opacity={ease(f, cue(scene, 0, 'Above it'), 12)} />
      </Stage>
      <Card x={RX - 60} y={200} w={1000} color={GRN} start={cue(scene, 0, 'A wedged')}>
        Wedged square = width at its top
      </Card>
      <Card x={RX - 60} y={400} w={1000} color={VIO} start={cue(scene, 0, 'Above it')}>
        Above it: a smaller copy → repeat
      </Card>
      <SignOff start={at(scene, 1, 0.1)} text="See you at the next one!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  width: Width,
  guess: Guess,
  stack: Stack,
  copies: Copies,
  gap: Gap,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VAns,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null);

// YouTube thumbnail (`<slug>-thumb`, poster.jpg): the off-scale stack (no measurable answer), a `?` bracket beside it.
const GTH = mk(110, 560, 0.9, 640, 480);
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['How tall', 'is this', <span key="s" style={{ color: RED }}>stack?</span>]}>
    <svg viewBox="0 0 800 640" style={{ width: '100%', height: '100%' }}>
      <Tri g={GTH} lblSize={52} />
      {OFFSQ.slice(0, 3).map((q, i) => {
        const [x0, x1] = offX(q.s);
        return <Sq key={i} g={GTH} x0={x0} x1={x1} y0={q.y0} y1={q.y1} color={[GRN, VIO, AMB][i]} fill={0.4} w={7} />;
      })}
      <Lbl p={[GTH.m(320, 0)[0], GTH.m(0, 0)[1] + 50]} text="16" size={56} />
      <path d={`M ${GTH.m(660, 0)[0] - 14} ${GTH.m(0, 0)[1]} H ${GTH.m(660, 0)[0]} V ${GTH.m(0, 480)[1]} H ${GTH.m(660, 0)[0] - 14}`} fill="none" stroke={INK} strokeWidth={8} strokeLinecap="round" />
      <Lbl p={[GTH.m(660, 0)[0] + 16, (GTH.m(0, 0)[1] + GTH.m(0, 480)[1]) / 2]} text="16" size={56} anchor="start" />
      <path d={`M ${GTH.m(-10, 0)[0] + 14} ${GTH.m(0, 0)[1]} H ${GTH.m(-10, 0)[0]} V ${GTH.m(0, 442)[1]} H ${GTH.m(-10, 0)[0] + 14}`} fill="none" stroke={RED} strokeWidth={9} strokeLinecap="round" />
      <Lbl p={[GTH.m(-10, 0)[0] - 14, (GTH.m(0, 0)[1] + GTH.m(0, 442)[1]) / 2]} text="?" size={96} anchor="end" color={RED} />
    </svg>
  </ThumbFrame>
);

export type { Scene };
void PACIFICO;
